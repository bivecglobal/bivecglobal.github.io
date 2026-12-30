#!/usr/bin/env python3
"""Saca una imagen real del resultado de cada herramienta, en cada idioma, y la anota en imagenes.json.
Uso: python3 tools/espejo/imagenes.py http://localhost:8788 [slug...]   (después: espejo.py arma)"""
import sys, os, json, io, html
from playwright.sync_api import sync_playwright
from PIL import Image
import espejo as e
TABLAS = {'anova-un-factor-apa7': 1, 'kruskal-wallis-apa7': 1, 'prueba-wilcoxon-apa7': 1, 'regresion-lineal-simple-apa7': 1, 'tamano-efecto-d-cohen': 1, 'u-de-mann-whitney-apa7': 1, 'kmo-bartlett-online': 1, 'calculadora-kr20': 1, 'contraste-hipotesis-apa7': ('loadCurrentExample', 'downloadHypDocx'), 'ave-fiabilidad-compuesta': 1, 'indice-de-lawshe-cvr': 1, 'conversor-tamano-efecto': 1, 'generador-baremos-percentiles': ('loadNormSample', 'downloadNormDocx'), 'chi-cuadrado-apa7': 1, 'correlacion-spearman-apa7': 1, 'kappa-cohen-fleiss': 1, 'tamano-muestral-tesis': ('loadExample', 'exportSampleDocx'), 'calculadora-rci-cambio-clinico': ('loadExample', 'exportRciDocx'), 'alfa-cronbach-omega': ('loadLikertSample', 'downloadRelDocx'), 'v-de-aiken': ('loadExample', 'downloadAikenDocx'), 'prueba-normalidad-shapiro-wilk': ('loadNormalSample', 'downloadNormalityDocx'), 'potencia-estadistica-gpower': 1, 't-de-student-apa7': 1, 'tabla-descriptivos-correlaciones-apa7': 1}
G = {  # gráficos de Studio: título por idioma
 'formato-juicio-expertos-word': ('#pvBox', {'es': 'Matriz de validación con cuatro criterios para cada ítem, lista para el experto', 'en': 'Rating matrix with four criteria per item, ready for the expert', 'pt': 'Matriz de avaliação com quatro critérios por item, pronta para o juiz', 'fr': 'Matrice d’évaluation avec quatre critères par item, prête pour l’expert'}),
 'bioplot-graficas-cientificas': ('#stMainSvgStage svg', {'es': 'Gráfico científico que compara grupos, con pruebas estadísticas', 'en': 'Scientific graph comparing groups, with statistical tests', 'pt': 'Gráfico científico que compara grupos, com testes estatísticos', 'fr': 'Graphique scientifique comparant des groupes, avec tests statistiques'}),
 'curva-kaplan-meier': ('#stMainSvgStage svg', {'es': 'Curva de supervivencia de Kaplan-Meier con tabla de personas en riesgo', 'en': 'Kaplan-Meier survival curve with number-at-risk table', 'pt': 'Curva de sobrevivência de Kaplan-Meier com tabela de pessoas em risco', 'fr': 'Courbe de survie de Kaplan-Meier avec tableau des sujets à risque'}),
 'curva-roc-delong': ('#stMainSvgStage svg', {'es': 'Curva ROC con AUC y comparación de DeLong', 'en': 'ROC curve with AUC and DeLong comparison', 'pt': 'Curva ROC com AUC e comparação de DeLong', 'fr': 'Courbe ROC avec AUC et comparaison de DeLong'}),
 'grafico-bland-altman': ('#stMainSvgStage svg', {'es': 'Gráfico de Bland-Altman con sesgo y límites de acuerdo', 'en': 'Bland-Altman plot with bias and limits of agreement', 'pt': 'Gráfico de Bland-Altman com viés e limites de concordância', 'fr': 'Graphique de Bland-Altman avec biais et limites d’agrément'}),
 'iramuteq-web-reinert': ('#stMainSvgStage svg', {'es': 'Dendrograma de clases de palabras con el método Reinert', 'en': 'Word-class dendrogram using the Reinert method', 'pt': 'Dendrograma de classes de palavras com o método Reinert', 'fr': 'Dendrogramme des classes de mots selon la méthode Reinert'}),
 'tabla-1-clinica': ('#stPubTable', {'es': 'Tabla 1 con las características de los participantes por grupo, valor p y SMD', 'en': 'Table 1 with participant characteristics by group, p-values and SMD', 'pt': 'Tabela 1 com as características dos participantes por grupo, valor de p e SMD', 'fr': 'Tableau 1 des caractéristiques des participants par groupe, valeur p et SMD'}),
 'psicometria-redes': ('#netSvgContainer svg', {'es': 'Red psicométrica de síntomas con sus conexiones', 'en': 'Psychometric network of symptoms and their connections', 'pt': 'Rede psicométrica de sintomas e suas conexões', 'fr': 'Réseau psychométrique des symptômes et de leurs liens'}),
 'machine-learning-redes-neuronales': ('.ml-svg-card svg', {'es': 'Resultado de un modelo de machine learning entrenado en el navegador', 'en': 'Result of a machine learning model trained in the browser', 'pt': 'Resultado de um modelo de machine learning treinado no navegador', 'fr': 'Résultat d’un modèle de machine learning entraîné dans le navigateur'}),
}
ALT = {'es': 'Tabla APA 7 de ejemplo: ', 'en': 'Example APA 7 table: ', 'pt': 'Exemplo de tabela APA 7: ', 'fr': 'Exemple de tableau APA 7 : '}
ALTG = {'es': 'Ejemplo: ', 'en': 'Example: ', 'pt': 'Exemplo: ', 'fr': 'Exemple : '}
CAP = {'es': 'Resultado real de esta herramienta con sus datos de ejemplo. El tuyo se descarga con este mismo formato.', 'en': 'Actual output from this tool with its sample data. Yours downloads in this same format.', 'pt': 'Resultado real desta ferramenta com os dados de exemplo. O seu é baixado neste mesmo formato.', 'fr': 'Résultat réel de cet outil avec ses données d’exemple. Le vôtre se télécharge dans ce même format.'}
PRE = {'es': ('ejemplo-tabla-apa7-', 'ejemplo-'), 'en': ('apa7-table-example-', 'example-'), 'pt': ('exemplo-tabela-apa7-', 'exemplo-'), 'fr': ('exemple-tableau-apa7-', 'exemple-')}
CSS = '''*{box-sizing:border-box;margin:0}body{width:1200px;background:#fff;font-family:Inter,sans-serif}.k{padding:56px 60px 40px;min-height:675px;display:flex;flex-direction:column}
.n{font:700 26px/1.3 "Times New Roman",Tinos,Liberation Serif,serif}.t{font:italic 26px/1.4 "Times New Roman",Tinos,Liberation Serif,serif;margin:8px 0 22px}table{width:100%;border-collapse:collapse;font:24px/1.35 "Times New Roman",Tinos,Liberation Serif,serif;border-top:2px solid #000;border-bottom:2px solid #000}
th{font-weight:400;border-bottom:1.5px solid #000;padding:12px 10px;text-align:center}td{padding:10px;text-align:center}th:first-child,td:first-child{text-align:left}.o{font:20px/1.45 "Times New Roman",Tinos,Liberation Serif,serif;margin-top:18px}.g svg{width:100%;height:auto;max-height:820px}
.p{margin-top:auto;padding-top:34px;display:flex;justify-content:space-between;font-size:19px;color:#142B47;font-weight:600}.p span:last-child{color:#0F766E}'''
def main(base, solo):
    D = e.js('imagenes.json'); E = lambda t: html.escape(str(t))
    with sync_playwright() as p:
        b = p.chromium.launch()
        for slug in [*TABLAS, *G]:
            if solo and slug not in solo: continue
            es = f'/herramientas/{slug}/'; r = e.RUTAS.get(es, {})
            for l, u in [('es', es)] + [(l, r[l]) for l in e.LANGS if r.get(l)]:
                if l != 'es' and slug in TABLAS and not r.get('espejo'): continue
                c = b.new_context(viewport={'width': 1280, 'height': 900}, device_scale_factor=2); g = c.new_page()
                g.goto(base + u); g.wait_for_timeout(2600)
                if slug in TABLAS:
                    ej, dl = TABLAS[slug] if TABLAS[slug] != 1 else ('loadExample', 'dlDocx')
                    g.evaluate("(f)=>{BivecDocxApa7.downloadTableDocx=o=>{window.__o=o};if(window[f])window[f]()}", ej); g.wait_for_timeout(900); g.evaluate("(f)=>window[f]()", dl); g.wait_for_timeout(200)
                    o = g.evaluate("()=>window.__o&&{n:__o.tableNumber,t:__o.tableTitle,h:__o.headers,r:__o.rows,o:__o.note||''}")
                    if not o: print('SIN TABLA', u); c.close(); continue
                    tit = o['t']; w = f'<p class="n">{E(o["n"])}</p><p class="t">{E(tit)}</p><table><tr>' + ''.join(f'<th>{E(x)}</th>' for x in o['h']) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{E(x)}</td>' for x in f) + '</tr>' for f in o['r'][:12]) + '</table>' + (f'<p class="o"><i>{ {"es":"Nota.","en":"Note.","pt":"Nota.","fr":"Note."}[l]}</i> {E(o["o"])}</p>' if o['o'] else ''); pre = PRE[l][0]; alt = ALT[l] + tit
                else:
                    sel, T = G[slug]; slug == 'formato-juicio-expertos-word' and (g.click('[role=tab]:nth-child(2)'), g.set_viewport_size({'width': 1400, 'height': 1400}), g.add_style_tag(content='#pvBox{max-height:none!important;width:1050px}#pvBox .pv-tbl th,#pvBox .pv-tbl td{overflow-wrap:normal;word-break:normal}'), g.wait_for_timeout(300)); tit = T[l]; pre = PRE[l][1]; alt = ALTG[l] + tit
                    v = g.query_selector(sel)
                    if not v: print('SIN GRAFICO', u); c.close(); continue
                    slug == 'tabla-1-clinica' and g.add_style_tag(content='#stPubTable button{display:none!important}'); v.scroll_into_view_if_needed(); png = v.screenshot(); import base64
                    w = f'<p class="n" style="font-family:Inter,sans-serif;margin-bottom:20px">{E(tit)}</p><img style="width:100%;height:auto" src="data:image/png;base64,{base64.b64encode(png).decode()}">'
                h = c.new_page(); h.set_viewport_size({'width': 1200, 'height': 675});
                h.set_content(f'<html lang="{l}"><style>{CSS}</style><div class="k">{w}<div class="p"><span>BIVEC Open Lab</span><span>somosbivec.com</span></div></div>'); h.wait_for_timeout(250)
                im = Image.open(io.BytesIO(h.query_selector('.k').screenshot())).convert('RGB'); im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
                hub = {'es': '/herramientas/', 'en': '/en/tools/', 'pt': '/pt/ferramentas/', 'fr': '/fr/outils/'}[l]; src = f'{hub}img/{pre}{u.strip("/").split("/")[-1].replace("-apa7", "")}.webp'
                f = e.RAIZ + src; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f, 'WEBP', quality=84, method=6)
                D[u] = {'src': src, 'w': 1200, 'h': im.height, 'alt': alt[:180], 'cap': tit.rstrip('.') + '. ' + CAP[l]}; print(l, src, im.size, os.path.getsize(f) // 1024, 'KB'); c.close()
    json.dump(D, open(e.AQUI + '/imagenes.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
main(sys.argv[1], sys.argv[2:])

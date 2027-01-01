#!/usr/bin/env python3
"""Identidad BIVEC en todas las páginas con cabecera: logo fijo, botón claro/oscuro y serie gráfica por familia.
Se puede ejecutar las veces que haga falta. Uso: python3 tools/marca.py"""
import glob, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
V = "20261229v364"
MARK = ('<svg class="bvc-mark" viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#142B47"/>'
 '<path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/>'
 '<rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg>')
TXT = {"es": "Cambiar entre modo claro y oscuro", "en": "Switch between light and dark mode", "pt": "Alternar entre modo claro e escuro", "fr": "Basculer entre mode clair et sombre", "de": "Zwischen hellem und dunklem Modus wechseln"}
ICO = 'width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
BTN = ('<button type="button" class="bvc-tema" data-bvc-tema aria-label="{0}" title="{0}"><svg class="t-luna" ' + ICO + '><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>'
 '<svg class="t-sol" ' + ICO + '><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>')
SNIP = ('<!-- BIVEC:TEMA --><script>(function(d,u){var h=d.documentElement,t=null;try{t=localStorage.getItem("bivec:theme")}catch(e){}'
 'if(t==="dark"){h.setAttribute("data-theme","dark");d.write(\'<script src="\'+u+\'"><\\/script>\')}'
 'd.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-bvc-tema]");if(!b)return;var o=h.getAttribute("data-theme")!=="dark";'
 'try{localStorage.setItem("bivec:theme",o?"dark":"light")}catch(x){}if(o){h.setAttribute("data-theme","dark");if(window.BivecTema)BivecTema.on();else{var s=d.createElement("script");s.src=u;d.head.appendChild(s)}}'
 'else{h.removeAttribute("data-theme");window.BivecTema&&BivecTema.off()}})})(document,"/shared/bivec-theme.js?v=' + V + '")</script><!-- /BIVEC:TEMA -->')
TESTS = ("evaluacion", "big-five", "phq-9", "gad-7", "phq-gad", "burnout-laboral", "orientacion-vocacional", "escala-rosenberg")
LECTURA = ("privacidad", "terminos", "accesibilidad", "permanencia")
LIBRES = ("index.html", "developers", "estandar", "voluntariado", "segunda-mirada", "v")
def serie(r):
    a = r[1] if r[0] in ("en", "pt", "fr", "de") and len(r) > 2 else r[0]
    if a in TESTS: return "tests"
    if a == "nom-035" or a.startswith("riesgo-"): return "riesgo"
    if a in ("herramientas", "studio", "tesis", "guias", "guides", "tools", "ferramentas", "outils", "survey-data-cleaner", "limpeza-dados-questionario"): return "datos"
    if re.match(r"(test|teste|escala|echelle|indice|holland|rosenberg|satisfaction|who-5|pcl|gds|dass)-|.*-test$", a): return "tests"
    return "proyecto"
if __name__ == "__main__":
    n = 0
    for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
        rel = pathlib.Path(f).relative_to(ROOT).parts
        s = o = open(f, encoding="utf-8", newline="").read()
        if 'class="bvc-hdr"' not in s: continue
        lang = (re.search(r'<html[^>]*lang="(\w\w)', s) or [0, "es"])[1]
        s = re.sub(r'(<a class="bvc-brand"[^>]*>)\s*(?:<svg class="bvc-mark".*?</svg>\s*)?', lambda m: m[1] + MARK, s, flags=re.S)
        s = re.sub(r'<button type="button" class="bvc-tema".*?</button>\s*', "", s, flags=re.S)
        if 'id="navAccountBtn"' in s:
            s = re.sub(r'(<a id="navAccountBtn")', lambda m: BTN.format(TXT.get(lang, TXT["es"])) + "\n      " + m[1], s, count=1)
        else:
            s = re.sub(r'(<button[^>]*id="mobMenuBtn")', lambda m: BTN.format(TXT.get(lang, TXT["es"])) + "\n      " + m[1], s, count=1)
        s = re.sub(r'\s*<!-- BIVEC:TEMA -->.*?<!-- /BIVEC:TEMA -->', "", s, flags=re.S)
        s = s.replace("</head>", SNIP + "\n</head>", 1)
        s = re.sub(r'(<body\b[^>]*?)(?: data-serie="\w+")?>', lambda m: f'{m[1]} data-serie="{serie(rel)}">', s, count=1)
        # Páginas de contenido centrado: misma medida que la cabecera ("lectura" limita el largo del texto)
        m = re.search(r"<main\b[^>]*>", s)
        if m and rel[0] not in LIBRES:
            med = "lectura" if rel[0] in LECTURA or "bvc-g-main" in m[0] else "amplia"
            s = s.replace(m[0], re.sub(r' data-medida="\w+"', "", m[0])[:-1] + f' data-medida="{med}">', 1)
        if s != o: open(f, "w", encoding="utf-8", newline="").write(s); n += 1
    print("páginas actualizadas:", n)

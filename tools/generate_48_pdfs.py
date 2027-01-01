#!/usr/bin/env python3
"""
BIVEC Open Lab — Batch Generator for 48 Printable Tagged A4 Vector PDFs (12 scales x 4 langs).
Lee los ítems con tools/pdf_datos.js (los mismos archivos de los tests en línea). Uso: python3 tools/generate_48_pdfs.py
and keeps the 4 existing legacy ES PDF URLs untouched so existing Google rankings/backlinks stay 100% intact.
Generates 44 new tagged (PDF/UA) vector PDFs across /descargas/, /en/downloads/, /pt/arquivos/, /fr/fichiers/.
"""
import html as htmllib
import json
import base64
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads(subprocess.check_output(["node", str(ROOT / "tools/pdf_datos.js")], text=True))
FUENTE = "".join(
    '@font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,%s) format("woff2"); unicode-range: %s; }\n'
    % (base64.b64encode((ROOT / "shared/fonts" / f).read_bytes()).decode(), u)
    for f, u in (("inter-var-latin.woff2", "U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212"), ("inter-var-latin-ext.woff2", "U+0100-02BA"))
)

CSS = FUENTE + """
@page { size: A4; margin: 12mm 14mm 12mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
/* --t es el tamaño de letra de la hoja: ajusta() lo sube hasta llenar la página y nunca deja que pase a otra. */
body { --t: 10pt; font: 10pt/1.4 Inter, Arial, sans-serif; color: #0F172A; margin: 0; }
.nb { white-space: nowrap; }
.hdr { display: flex; justify-content: space-between; align-items: flex-end; gap: 6mm; border-bottom: 1.5px solid #142B47; padding-bottom: 2.5mm; margin-bottom: 3mm; }
.hdr > :last-child { flex: none; font-size: 9pt; color: #475569; }
.brand { font-size: 9pt; font-weight: 600; color: #0F766E; margin-bottom: .5mm; }
h1 { font-size: 16pt; color: #142B47; margin: 0; line-height: 1.2; letter-spacing: -.01em; text-wrap: balance; }
h2 { font-size: 1.12em; color: #142B47; margin: 1.15em 0 .5em; break-after: avoid; }
p { margin: 0 0 2.5mm; }
.sub { color: #334155; }
.meta-row { display: flex; gap: 6mm; margin: 4mm 0 5mm; }
.meta-row span { flex: 1; border-bottom: 1px solid #64748B; padding-bottom: 1mm; font-size: 9.5pt; color: #334155; }
.hoja { font-size: var(--t); }
.hoja > .sub { font-size: max(1em, 10pt); margin-bottom: 2mm; }
table { width: 100%; border-collapse: collapse; margin-bottom: 3mm; }
th { background: #E8EEF5; color: #142B47; font-size: .86em; font-weight: 600; padding: .5em .25em; text-align: center; line-height: 1.2; border-bottom: 1.3px solid #142B47; }
th:first-child { text-align: left; padding-left: .6em; }
td { border-bottom: 1px solid #CBD5E1; padding: .42em .25em; text-align: center; vertical-align: middle; line-height: 1.28; }
td:first-child { text-align: left; padding-left: .6em; padding-right: .8em; }
tr { break-inside: avoid; }
.it { display: flex; gap: .45em; }
.it b { flex: none; min-width: 1.35em; font-weight: 600; color: #475569; }
.o { display: inline-flex; align-items: center; justify-content: center; min-width: 2.05em; height: 2.05em; padding: 0 .35em; border: 1.2px solid #142B47; border-radius: 99px; font-size: .88em; font-weight: 600; color: #142B47; }
.num .o { min-width: 2.6em; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
.two-col td { padding-left: .1em; padding-right: .1em; }
.two-col td:first-child { padding-left: .2em; }
.two-col .it { gap: .25em; }
.two-col .it b { min-width: 1.6em; }
.two-col .o { min-width: 1.75em; height: 1.75em; padding: 0; }
.llena td { padding-top: .2em; padding-bottom: .2em; line-height: 1.2; }
.llena .o { height: 1.62em; min-width: 1.62em; padding: 0 .25em; }
.num { table-layout: fixed; }
.llena .num .o { min-width: 2.5em; }
.llena table { margin-bottom: 1.5mm; }
.parte { font-weight: 700; color: #142B47; margin: .9em 0 .35em; break-after: avoid; }
.leyenda { display: flex; flex-wrap: wrap; gap: .25em 1.3em; margin: 0 0 1em; font-size: max(.95em, 8.5pt); }
.foot { margin: 3mm 0 0; font-size: 8pt; line-height: 1.4; color: #475569; }
.page-break { break-before: page; font-size: var(--t2, 9.5pt); }
.key-tbl th, .key-tbl td { text-align: left; padding: .45em .7em; }
.key-tbl .casilla { border-left: 1px solid #CBD5E1; }
.box { background: #F3F6FA; border-radius: 5px; padding: .8em 1em; }
.crisis { border: 1px solid #DC2626; border-radius: 5px; padding: .7em 1em; margin: .9em 0; color: #7F1D1D; }
.cta { margin: 1.2em 0 0; color: #134E4A; }
"""

LANG_UI = {
    "es": {
        "html_lang": "es",
        "fields": ("Código / ID:", "Edad:", "Fecha:"),
        "item_col": "Ítem / Enunciado",
        "key_title": "Hoja de calificación e interpretación",
        "key_note": "Esta página es para quien aplica o corrige el instrumento. No la entregues a la persona evaluada.",
        "score_h": "Regla de puntuación",
        "bands_h": "Puntos de corte y categorías orientativas",
        "ws_h": "Hoja de cálculo manual",
        "ethics_h": "Nota clínica y uso responsable",
        "ethics_p": "Este instrumento es una herramienta de tamizaje, seguimiento o investigación y no sustituye una evaluación diagnóstica presencial. Los resultados deben interpretarse junto con entrevista clínica y baremos poblacionales.",
        "crisis_h": "Líneas gratuitas de apoyo en crisis (24/7)",
        "crisis_p": "EE. UU. / PR: 988 (opción 2) · España: 024 · México: 800 911 2000 · Ecuador: 171 (op. 6) · Colombia: 106 · Argentina: 135 · Chile: *4141 · Perú: 113 (op. 5) · Directorio 22 países: somosbivec.com/lineas-ayuda/",
        "cite_h": "Cita académica sugerida (APA 7)",
        "cta_p": "¿Prefieres que se calcule solo? Hazlo gratis, sin registro y sin enviar tus datos en <strong>https://somosbivec.com{url}</strong>",
        "pdf_footer": "{lic} · BIVEC Open Lab · somosbivec.com{url}",
        "col_score": "Puntaje",
        "col_cat": "Interpretación / Categoría",
        "col_sub": "Subescala / Factor",
        "col_items": "Ítems",
        "col_raw": "Suma",
        "col_final": "Final",
    },
    "en": {
        "html_lang": "en",
        "fields": ("Participant ID:", "Age:", "Date:"),
        "item_col": "Item / Statement",
        "key_title": "Scoring and interpretation sheet",
        "key_note": "For clinician, researcher, or administrator use only. Detach before giving Page 1 to the respondent.",
        "score_h": "Scoring procedure",
        "bands_h": "Standard cut-offs and severity / profile bands",
        "ws_h": "Manual scoring worksheet",
        "ethics_h": "Clinical & ethical notice",
        "ethics_p": "This instrument is intended for screening, symptom monitoring, education, or research and does not replace a formal clinical diagnosis. Interpret scores within full clinical and cultural context.",
        "crisis_h": "Free 24/7 Crisis Support Lines",
        "crisis_p": "US & Canada: Call or text 988 · UK: 116 123 (Samaritans) · Australia: 13 11 14 (Lifeline) · Ireland: 116 123 · International directory: somosbivec.com/en/bivec-psy/",
        "cite_h": "Suggested academic citation (APA 7)",
        "cta_p": "Want it scored for you? Free, no sign-up, and your answers stay on your device: <strong>https://somosbivec.com{url}</strong>",
        "pdf_footer": "{lic} · BIVEC Open Lab · somosbivec.com{url}",
        "col_score": "Score",
        "col_cat": "Interpretation / Band",
        "col_sub": "Subscale / Factor",
        "col_items": "Items",
        "col_raw": "Sum",
        "col_final": "Final",
    },
    "pt": {
        "html_lang": "pt-BR",
        "fields": ("Código / ID:", "Idade:", "Data:"),
        "item_col": "Item / Afirmação",
        "key_title": "Folha de correção e interpretação",
        "key_note": "Esta página destina-se ao profissional, pesquisador ou aplicador. Não entregue ao respondente.",
        "score_h": "Regra de pontuação",
        "bands_h": "Pontos de corte e faixas de interpretação",
        "ws_h": "Quadro de soma manual",
        "ethics_h": "Nota clínica e ética",
        "ethics_p": "Este instrumento destina-se a triagem, acompanhamento clínico, ensino ou pesquisa científica e não substitui avaliação diagnóstica presencial. Nota: não possui caráter de teste psicológico restrito (SATEPSI).",
        "crisis_h": "Apoio gratuito em crise emocional (24h)",
        "crisis_p": "Brasil: CVV 188 (ligação gratuita 24h ou cvv.org.br) · Emergências: SAMU 192 · Portugal: SOS Voz Amiga 213 544 545 / SNS 24 (808 24 24 24).",
        "cite_h": "Referência bibliográfica (ABNT / APA 7)",
        "cta_p": "Prefere que o cálculo seja automático? Grátis, sem cadastro e sem enviar seus dados em <strong>https://somosbivec.com{url}</strong>",
        "pdf_footer": "{lic} · BIVEC Open Lab · somosbivec.com{url}",
        "col_score": "Escore",
        "col_cat": "Interpretação / Faixa",
        "col_sub": "Subescala / Fator",
        "col_items": "Itens",
        "col_raw": "Soma",
        "col_final": "Final",
    },
    "fr": {
        "html_lang": "fr",
        "fields": ("Code / ID :", "Âge :", "Date :"),
        "item_col": "Item / Énoncé",
        "key_title": "Grille de cotation et d'interprétation",
        "key_note": "Page réservée au clinicien ou au chercheur. Ne pas remettre à la personne évaluée.",
        "score_h": "Règle de cotation",
        "bands_h": "Seuils cliniques et catégories d'interprétation",
        "ws_h": "Tableau de calcul manuel",
        "ethics_h": "Note clinique et déontologique",
        "ethics_p": "Cet instrument est destiné au dépistage, au suivi clinique, à l'enseignement ou à la recherche ; il ne remplace pas un diagnostic clinique posé par un professionnel qualifié.",
        "crisis_h": "Lignes gratuites d'aide et de prévention du suicide (24h/24)",
        "crisis_p": "France : 3114 (gratuit, 24h/24, 7j/7) · Belgique : 0800 32 123 · Suisse : 143 (La Main Tendue) · Québec / Canada : 988 ou 1-866-APPELLE.",
        "cite_h": "Référence académique (APA 7 / ISO 690)",
        "cta_p": "Vous préférez un calcul automatique ? Gratuit, sans inscription et sans envoi de vos réponses : <strong>https://somosbivec.com{url}</strong>",
        "pdf_footer": "{lic} · BIVEC Open Lab · somosbivec.com{url}",
        "col_score": "Score",
        "col_cat": "Interprétation / Niveau",
        "col_sub": "Sous-échelle / Facteur",
        "col_items": "Items",
        "col_raw": "Somme",
        "col_final": "Final",
    },
}


def esc(s):
    # En francés, el signo final nunca queda solo en otra línea.
    return htmllib.escape(re.sub(r" (?=[?!:;»%])", "\u00a0", str(s)), quote=True)


def nb(t):
    """Siglas como GAD-7 o IPIP-50 nunca se parten en dos líneas."""
    return re.sub(r"[A-Z]{2,}-\d+|DSM-5", lambda m: f'<span class="nb">{m[0]}</span>', t)


def tel(t):
    """Un teléfono nunca se parte en dos líneas."""
    t = re.sub(r"(?<=\d) (?=\d)", "\u00a0", t)
    return re.sub(r"(1-866-APPELLE|somosbivec\.com/\S+)", r'<span style="white-space:nowrap">\1</span>', t)


def sin_num(o):
    return re.sub(r"^\d\s*[·=]\s*", "", str(o))


def fila(n, txt, values):
    return f'<tr><td><div class="it"><b>{n}.</b><span>{esc(txt)}</span></div></td>' + "".join(f'<td><span class="o">{esc(v)}</span></td>' for v in values) + "</tr>"


def tabla(col, items, desde, options, values, ancho):
    num = " class=\"num\"" if any(len(str(v)) > 2 for v in values) else ""
    ths = f"<th>{esc(col)}</th>" + "".join(f'<th style="width:{ancho}">{esc(sin_num(o))}</th>' for o in options)
    return f"<table{num}><thead><tr>{ths}</tr></thead><tbody>" + "".join(fila(desde + k + 1, t, values) for k, t in enumerate(items)) + "</tbody></table>"


LIC = {
    "libre": {"es": "Uso libre, sin permiso previo", "en": "Free to use, no permission required", "pt": "Uso livre, sem autorização prévia", "fr": "Utilisation libre, sans autorisation préalable"},
    "dp": {"es": "Dominio público, citando a los autores", "en": "Public domain, credit the authors", "pt": "Domínio público, citando os autores", "fr": "Domaine public, en citant les auteurs"},
    "nc": {"es": "Uso académico y no comercial citando a los autores", "en": "Academic and non-commercial use, credit the authors", "pt": "Uso acadêmico e não comercial, citando os autores", "fr": "Usage académique et non commercial, en citant les auteurs"},
    "oms": {"es": "© OMS 2024, licencia CC BY-NC-SA 3.0 IGO (uso no comercial). La OMS no ha revisado esta traducción", "en": "© WHO 2024, licence CC BY-NC-SA 3.0 IGO (non-commercial use)", "pt": "© OMS 2024, licença CC BY-NC-SA 3.0 IGO (uso não comercial). A OMS não revisou esta tradução", "fr": "© OMS 2024, licence CC BY-NC-SA 3.0 IGO (usage non commercial). L'OMS n'a pas revu cette traduction"},
    "onet": {"es": "Basado en O*NET® Mini-IP (USDOL/ETA)", "en": "Based on the O*NET® Mini-IP (USDOL/ETA)", "pt": "Baseado no O*NET® Mini-IP (USDOL/ETA)", "fr": "D'après l'O*NET® Mini-IP (USDOL/ETA)"},
}
LIC_DE = {"PHQ-9": "libre", "GAD-7": "libre", "PHQ-9 + GAD-7": "libre", "CBI-19": "nc", "RSES-10": "nc", "WHO-5": "oms", "RIASEC-30": "onet"}
IMPR = {"es": "Instrumento imprimible", "en": "Printable form", "pt": "Instrumento para impressão", "fr": "Questionnaire imprimable"}
# Hoja de cálculo: cada palabra en el idioma de la hoja.
HOJA = {
    "Reverse (NO=1)": {"es": "Inversos (No = 1)", "en": "Reversed (No = 1)", "pt": "Invertidos (Não = 1)", "fr": "Inversés (Non = 1)"},
    "Direct (YES=1)": {"es": "Directos (Sí = 1)", "en": "Direct (Yes = 1)", "pt": "Diretos (Sim = 1)", "fr": "Directs (Oui = 1)"},
    "Direct": {"en": "Direct", "pt": "Diretos", "fr": "Directs"},
    "Reversed (5−x)": {"en": "Reversed (5 − answer)", "pt": "Invertidos (5 − resposta)", "fr": "Inversés (5 − réponse)"},
    "Personal (mean)": {"en": "Personal (mean)", "pt": "Pessoal (média)", "fr": "Personnel (moyenne)"},
    "Work (mean, #13 rev)": {"en": "Work (mean, item 13 reversed)", "pt": "Trabalho (média, item 13 invertido)", "fr": "Travail (moyenne, item 13 inversé)"},
    "Client (mean)": {"en": "Client (mean)", "pt": "Clientes (média)", "fr": "Usagers (moyenne)"},
    "WHO-5 (raw × 4)": {"es": "WHO-5 (suma × 4)", "en": "WHO-5 (sum × 4)", "pt": "WHO-5 (soma × 4)", "fr": "WHO-5 (somme × 4)"},
    "1 – 5 (0–25 → ×4 = 0–100%)": {k: "1 – 5" for k in ("es", "en", "pt", "fr")},
    "1 – 5 (range 5–35)": {k: "1 – 5" for k in ("es", "en", "pt", "fr")},
    "D (×2)": {"es": "Depresión (×2)", "en": "Depression (×2)", "pt": "Depressão (×2)", "fr": "Dépression (×2)"},
    "A (×2)": {"es": "Ansiedad (×2)", "en": "Anxiety (×2)", "pt": "Ansiedade (×2)", "fr": "Anxiété (×2)"},
    "S (×2)": {"es": "Estrés (×2)", "en": "Stress (×2)", "pt": "Estresse (×2)", "fr": "Stress (×2)"},
}


def hoja(t, lang):
    if t in HOJA:
        return HOJA[t][lang]
    m = re.match(r"Cluster ([B-E])$", t)
    if m:
        return {"es": "Clúster ", "en": "Cluster ", "pt": "Grupo ", "fr": "Groupe "}[lang] + m[1]
    m = re.match(r"(.+) \(≥(\d) items? ≥2\)$", t)
    if m:
        n = int(m[2])
        return m[1] + {"es": f" (al menos {n} con 2 o más)", "en": f" (at least {n} rated 2 or more)", "pt": f" (pelo menos {n} com 2 ou mais)", "fr": f" (au moins {n} à 2 ou plus)"}[lang]
    return t


# Sube la letra hasta que la hoja 1 (--t) y la hoja 2 (--t2) llenen su página sin pasarse.
AJUSTA = """() => {
  const mm = 96 / 25.4, alto = (297 - 24) * mm - 6, b = document.body, h1 = document.getElementById("p1"), h2 = document.getElementById("p2"), out = [];
  b.style.width = (210 - 28) * mm + "px";
  for (const [h, v, max, min] of [[h1, "--t", 11.5, 7.5], [h2, "--t2", 10.5, 8]]) {
    let t = max; b.style.setProperty(v, t + "pt");
    while (t > min && h.getBoundingClientRect().height > alto) { t -= .1; b.style.setProperty(v, t.toFixed(1) + "pt"); }
    out.push([+t.toFixed(1), Math.round(100 * h.getBoundingClientRect().height / alto), h.scrollWidth > h.clientWidth + 1]);
  }
  b.style.width = ""; return out;
}"""


def build_pdf_html(spec):
    lang, u, n = spec["lang"], LANG_UI[spec["lang"]], len(spec["items"])
    col, vals = u["item_col"], spec["values"]
    ancho = f"{max(6.4, 7.6 - .2 * len(vals)) if len(spec['options'][0]) == 1 else (4.6 if len(vals) == 2 else (6.2 if len(vals) == 4 else 5.6))}em"
    leyenda = '<p class="leyenda">' + "".join(f"<span><strong>{esc(v)}</strong> {esc(sin_num(o))}</span>" for v, o in zip(vals, spec.get("leyenda") or spec["options"])) + "</p>"
    if spec.get("two_col_50"):
        cols = [tabla(col, spec["items"][a : a + 25], a, vals, vals, "2em") for a in (0, 25)]
        items_block = leyenda + f'<div class="two-col">{"".join(cols)}</div>'
    elif spec.get("bloques"):
        items_block = "".join(
            (f'<p class="parte">{esc(b["titulo"])}</p>' if b["titulo"] else "")
            + tabla(col, spec["items"][b["desde"] : b["desde"] + b["n"]], b["desde"], b["opts"], vals, "7.3em")
            for b in spec["bloques"]
        )
    elif spec.get("section_splits"):
        c = sorted(spec["section_splits"]) + [n]
        items_block = "".join(f'<p class="parte">{esc(spec["section_splits"][a])}</p>' + tabla(col, spec["items"][a:z], a, spec["options"], vals, ancho) for a, z in zip(c, c[1:]))
    elif spec.get("leyenda"):
        items_block = leyenda + tabla(col, spec["items"], 0, spec["options"], vals, "3em")
    else:
        items_block = tabla(col, spec["items"], 0, spec["options"], vals, ancho)

    bands_rows = "".join(
        f"<tr><td><strong>{nb(esc(b[0]))}</strong></td><td>{nb(esc(b[1]))}</td></tr>"
        for b in spec["bands"]
    )
    ws_rows = "".join(
        f"<tr><td>{nb(esc(hoja(r[0], lang)))}</td><td>{esc(hoja(r[1], lang))}</td><td class='casilla' style='width:24mm'></td><td class='casilla' style='width:24mm'></td></tr>"
        for r in spec["worksheet"]
    )
    crisis_html = (
        f'<div class="crisis"><strong>{esc(u["crisis_h"])}:</strong> {tel(esc(u["crisis_p"]))}</div>'
        if spec.get("clinical")
        else ""
    )

    return f"""<!DOCTYPE html>
<html lang="{u['html_lang']}">
<head>
<meta charset="utf-8" />
<title>{esc(spec['pdf_title'])}</title>
<meta name="author" content="BIVEC Open Lab" />
<meta name="description" content="{esc(spec['pdf_desc'])}" />
<style>{CSS}</style>
</head>
<body>
  <div id="p1">
  <div class="hdr">
    <div>
      <div class="brand">BIVEC Open Lab · {esc(spec['code'])}</div>
      <h1>{nb(esc(spec['title']))}</h1>
    </div>
    <div>somosbivec.com</div>
  </div>
  <div class="hoja"><p class="sub">{esc(spec['prompt'])}</p></div>
  <div class="meta-row"><span>{esc(u['fields'][0])}</span><span>{esc(u['fields'][1])}</span><span>{esc(u['fields'][2])}</span></div>
  <div class="hoja{" llena" if n >= 19 else ""}">{items_block}</div>
  <p class="foot">{esc(spec['ref'])}<br/>{esc(u['pdf_footer'].format(lic=LIC[LIC_DE.get(spec['code'], 'dp')][lang], url=spec['page_url']))}</p>
  </div>

  <div class="page-break" id="p2">
    <div class="hdr">
      <div>
        <div class="brand">BIVEC Open Lab · {esc(spec['code'])}</div>
        <h1>{esc(u['key_title'])}</h1>
      </div>
      <div class="nb">{esc(spec['code'])}</div>
    </div>
    <p class="sub">{esc(u['key_note'])}</p>

    <h2>{esc(u['score_h'])}</h2>
    <div class="box">{spec['scoring_html']}</div>

    <h2>{esc(u['bands_h'])}</h2>
    <table class="key-tbl"><thead><tr><th style="width:36%">{esc(u['col_score'])}</th><th>{esc(u['col_cat'])}</th></tr></thead><tbody>{bands_rows}</tbody></table>

    <h2>{esc(u['ws_h'])}</h2>
    <table class="key-tbl"><thead><tr><th>{esc(u['col_sub'])}</th><th>{esc(u['col_items'])}</th><th>{esc(u['col_raw'])}</th><th>{esc(u['col_final'])}</th></tr></thead><tbody>{ws_rows}</tbody></table>

    <h2>{esc(u['ethics_h'])}</h2>
    <p class="sub">{esc(u['ethics_p'])}</p>
    {crisis_html}

    <h2>{esc(u['cite_h'])}</h2>
    <p class="sub">{esc(spec['ref'])}<br/>BIVEC Open Lab. (2026). <em>{nb(esc(spec['title']))}</em> [{IMPR[lang]}]. https://somosbivec.com{esc(spec['page_url'])}</p>

    <div class="cta">{spec.get('cta') or u['cta_p'].format(url=esc(spec['page_url']))}</div>
  </div>
</body>
</html>"""


def make_specs():
    specs = []

    # ---- Helper maps for localized options & scoring rules ----
    phq_opts = {
        "es": ["Ningún día", "Varios días", "Más de la mitad", "Casi todos los días"],
        "en": ["Not at all", "Several days", "More than half the days", "Nearly every day"],
        "pt": ["Nenhuma vez", "Vários dias", "Mais da metade dos dias", "Quase todos os dias"],
        "fr": ["Jamais", "Plusieurs jours", "Plus de la moitié des jours", "Presque tous les jours"],
    }
    phq_prompt = {
        "es": "Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas?",
        "en": "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
        "pt": "Nas últimas 2 semanas, com que frequência você foi incomodado(a) por qualquer um dos problemas abaixo?",
        "fr": "Au cours des 2 dernières semaines, à quelle fréquence avez-vous été dérangé(e) par les problèmes suivants ?",
    }
    phq9_bands = {
        "es": [("0 – 4", "Mínimo / ausente"), ("5 – 9", "Síntomas depresivos leves"), ("10 – 14", "Moderado (punto de corte clínico estándar ≥ 10)"), ("15 – 19", "Moderadamente severo"), ("20 – 27", "Severo · Valorar atención clínica prioritaria")],
        "en": [("0 – 4", "Minimal / none"), ("5 – 9", "Mild depressive symptoms"), ("10 – 14", "Moderate (standard clinical cut-off ≥ 10)"), ("15 – 19", "Moderately severe"), ("20 – 27", "Severe · Active clinical evaluation warranted")],
        "pt": [("0 – 4", "Mínimo / ausente"), ("5 – 9", "Sintomas depressivos leves"), ("10 – 14", "Moderado (ponto de corte clínico padrão ≥ 10)"), ("15 – 19", "Moderadamente grave"), ("20 – 27", "Grave · Recomenda-se avaliação clínica prioritária")],
        "fr": [("0 – 4", "Minimal / absent"), ("5 – 9", "Symptômes dépressifs légers"), ("10 – 14", "Modéré (seuil clinique de référence ≥ 10)"), ("15 – 19", "Modérément sévère"), ("20 – 27", "Sévère · Évaluation clinique prioritaire recommandée")],
    }
    gad7_bands = {
        "es": [("0 – 4", "Ansiedad mínima"), ("5 – 9", "Ansiedad leve"), ("10 – 14", "Ansiedad moderada (punto de corte estándar ≥ 10)"), ("15 – 21", "Ansiedad severa")],
        "en": [("0 – 4", "Minimal anxiety"), ("5 – 9", "Mild anxiety"), ("10 – 14", "Moderate anxiety (standard cut-off ≥ 10)"), ("15 – 21", "Severe anxiety")],
        "pt": [("0 – 4", "Ansiedade mínima"), ("5 – 9", "Ansiedade leve"), ("10 – 14", "Ansiedade moderada (ponto de corte padrão ≥ 10)"), ("15 – 21", "Ansiedade grave")],
        "fr": [("0 – 4", "Anxiété minimale"), ("5 – 9", "Anxiété légère"), ("10 – 14", "Anxiété modérée (seuil clinique ≥ 10)"), ("15 – 21", "Anxiété sévère")],
    }

    # 1. PHQ-9 standalone (4 langs)
    phq9_meta = {
        "es": ("descargas/PHQ-9_Cuestionario_Depresion_Espanol_PDF_BIVEC.pdf", "/phq-9/", "Cuestionario de Depresión PHQ-9", "Test PHQ-9 en Español (PDF Imprimible + Clave) | BIVEC", "Cuestionario PHQ-9 imprimible con hoja de calificación y puntos de corte."),
        "en": ("en/downloads/PHQ-9_Depression_Scale_Printable_PDF_BIVEC.pdf", "/en/phq-9-depression-test/", "PHQ-9 Depression Questionnaire", "PHQ-9 Printable PDF + Scoring Key | BIVEC Open Lab", "Public-domain 9-item PHQ-9 printable questionnaire and clinician scoring key."),
        "pt": ("pt/arquivos/PHQ-9_Questionario_Depressao_PDF_Imprimivel_BIVEC.pdf", "/pt/phq-9/", "Questionário de Depressão PHQ-9", "PHQ-9 em Português PDF Imprimível + Correção | BIVEC", "Questionário PHQ-9 de 9 itens para imprimir com folha de correção."),
        "fr": ("fr/fichiers/PHQ-9_Questionnaire_Depression_PDF_Imprimable_BIVEC.pdf", "/fr/test-depression-phq-9/", "Questionnaire de Dépression PHQ-9", "PHQ-9 en Français PDF Imprimable + Cotation | BIVEC", "Questionnaire PHQ-9 imprimable avec grille de cotation clinique."),
    }
    phq9_score_rule = {
        "es": "Suma los valores marcados en los 9 ítems (0 a 3 cada uno). Rango total: <strong>0 a 27</strong>. <strong>Alerta de seguridad:</strong> cualquier respuesta ≥ 1 en el <strong>Ítem 9</strong> requiere exploración inmediata de riesgo suicida.",
        "en": "Sum all 9 items (0–3 each). Total range: <strong>0 to 27</strong>. <strong>Safety alert:</strong> any response ≥ 1 on <strong>Item 9</strong> requires immediate suicide-risk follow-up.",
        "pt": "Some os valores marcados nos 9 itens (0 a 3 cada). Escore total: <strong>0 a 27</strong>. <strong>Alerta de segurança:</strong> qualquer resposta ≥ 1 no <strong>Item 9</strong> requer avaliação imediata de risco de autoagressão.",
        "fr": "Additionnez les 9 items (0 à 3 chacun). Score total : <strong>0 à 27</strong>. <strong>Alerte de sécurité :</strong> toute réponse ≥ 1 à l'<strong>Item 9</strong> impose une évaluation immédiate du risque suicidaire.",
    }
    for lang, (out, url, title, pt, pd) in phq9_meta.items():
        items = [x["text"] for x in DATA["es"]["phq9"]] if lang == "es" else [x["t"] for x in DATA[lang]["phq_gad"]["items"][:9]]
        specs.append({
            "out": out, "lang": lang, "code": "PHQ-9", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": phq_prompt[lang], "items": items, "options": phq_opts[lang], "values": [0, 1, 2, 3],
            "scoring_html": phq9_score_rule[lang], "bands": phq9_bands[lang],
            "worksheet": [("PHQ-9 Total", "1 – 9")], "clinical": True,
            "ref": "Kroenke, K., Spitzer, R. L., & Williams, J. B. (2001). The PHQ-9: validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606–613.",
        })

    # 2. GAD-7 standalone (4 langs)
    gad7_meta = {
        "es": ("descargas/GAD-7_Cuestionario_Ansiedad_Espanol_PDF_BIVEC.pdf", "/gad-7/", "Cuestionario de Ansiedad GAD-7", "Test GAD-7 en Español (PDF Imprimible + Clave) | BIVEC", "Cuestionario GAD-7 de ansiedad imprimible con hoja de calificación."),
        "en": ("en/downloads/GAD-7_Anxiety_Scale_Printable_PDF_BIVEC.pdf", "/en/gad-7-anxiety-test/", "GAD-7 Anxiety Questionnaire", "GAD-7 Printable PDF + Scoring Key | BIVEC Open Lab", "Public-domain 7-item GAD-7 anxiety questionnaire and clinician scoring key."),
        "pt": ("pt/arquivos/GAD-7_Questionario_Ansiedade_PDF_Imprimivel_BIVEC.pdf", "/pt/gad-7/", "Questionário de Ansiedade GAD-7", "GAD-7 em Português PDF Imprimível + Correção | BIVEC", "Questionário GAD-7 de 7 itens para imprimir com folha de correção."),
        "fr": ("fr/fichiers/GAD-7_Questionnaire_Anxiete_PDF_Imprimable_BIVEC.pdf", "/fr/test-anxiete-gad-7/", "Questionnaire d'Anxiété GAD-7", "GAD-7 en Français PDF Imprimable + Cotation | BIVEC", "Questionnaire GAD-7 imprimable avec grille de cotation clinique."),
    }
    gad7_score_rule = {
        "es": "Suma los valores marcados en los 7 ítems (0 a 3 cada uno). Rango total: <strong>0 a 21</strong>. Punto de corte estándar de tamizaje para TAG: <strong>≥ 10</strong> (sensibilidad 89 %, especificidad 82 %).",
        "en": "Sum all 7 items (0–3 each). Total range: <strong>0 to 21</strong>. Standard GAD screening cut-off: <strong>≥ 10</strong> (sensitivity 89%, specificity 82%).",
        "pt": "Some os valores marcados nos 7 itens (0 a 3 cada). Escore total: <strong>0 a 21</strong>. Ponto de corte padrão para TAG: <strong>≥ 10</strong> (sensibilidade 89%, especificidade 82%).",
        "fr": "Additionnez les 7 items (0 à 3 chacun). Score total : <strong>0 à 21</strong>. Seuil clinique de dépistage du TAG : <strong>≥ 10</strong> (sensibilité 89 %, spécificité 82 %).",
    }
    for lang, (out, url, title, pt, pd) in gad7_meta.items():
        items = [x["text"] for x in DATA["es"]["gad7"]] if lang == "es" else [x["t"] for x in DATA[lang]["phq_gad"]["items"][9:16]]
        specs.append({
            "out": out, "lang": lang, "code": "GAD-7", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": phq_prompt[lang], "items": items, "options": phq_opts[lang], "values": [0, 1, 2, 3],
            "scoring_html": gad7_score_rule[lang], "bands": gad7_bands[lang],
            "worksheet": [("GAD-7 Total", "1 – 7")], "clinical": True,
            "ref": "Spitzer, R. L., Kroenke, K., Williams, J. B., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: the GAD-7. Archives of Internal Medicine, 166(10), 1092–1097.",
        })

    # 3. PHQ-9 + GAD-7 Combined (EN, PT, FR; ES already exists at test-phq-gad-es/archivos/Anexo1...)
    comb_meta = {
        "en": ("en/downloads/PHQ-9_GAD-7_Combined_1Page_Printable_PDF_BIVEC.pdf", "/en/phq-9-gad-7-test/", "PHQ-9 & GAD-7 Combined Scale (PHQ-ADS)", "PHQ-9 & GAD-7 Combined 1-Page Printable PDF | BIVEC", "Combined 16-item PHQ-9 + GAD-7 printable sheet with clinician scoring key."),
        "pt": ("pt/arquivos/PHQ-9_GAD-7_Escalas_Depressao_Ansiedade_PDF_BIVEC.pdf", "/pt/phq-gad/", "Escalas Combinadas PHQ-9 e GAD-7 (PHQ-ADS)", "PHQ-9 e GAD-7 Combinados PDF Imprimível | BIVEC", "Folha imprimível de 1 página com PHQ-9 (9 itens) e GAD-7 (7 itens) + chave."),
        "fr": ("fr/fichiers/PHQ-9_GAD-7_Depression_Anxiete_PDF_BIVEC.pdf", "/fr/test-phq-9-gad-7/", "Échelles Combinées PHQ-9 & GAD-7 (PHQ-ADS)", "PHQ-9 et GAD-7 Combinés PDF Imprimable | BIVEC", "Feuille imprimable 1 page PHQ-9 + GAD-7 avec grille de cotation."),
    }
    comb_rule = {
        "en": "Items 1–9 = <strong>PHQ-9 (0–27)</strong>; Items 10–16 = <strong>GAD-7 (0–21)</strong>; Combined <strong>PHQ-ADS (0–48)</strong> = PHQ-9 + GAD-7. Check <strong>Item 9</strong> for immediate safety protocol.",
        "pt": "Itens 1–9 = <strong>PHQ-9 (0–27)</strong>; Itens 10–16 = <strong>GAD-7 (0–21)</strong>; Composto <strong>PHQ-ADS (0–48)</strong> = PHQ-9 + GAD-7. Verifique sempre o <strong>Item 9</strong> para protocolo de segurança.",
        "fr": "Items 1–9 = <strong>PHQ-9 (0–27)</strong> ; Items 10–16 = <strong>GAD-7 (0–21)</strong> ; Composite <strong>PHQ-ADS (0–48)</strong> = PHQ-9 + GAD-7. Vérifiez systématiquement l'<strong>Item 9</strong>.",
    }
    comb_bands = {
        "en": [("PHQ-9 ≥ 10", "Moderate-to-severe depressive symptoms (5–9 mild, 10–14 moderate, 15–19 mod. severe, 20–27 severe)"), ("GAD-7 ≥ 10", "Moderate-to-severe anxiety (5–9 mild, 10–14 moderate, 15–21 severe)"), ("PHQ-ADS (0–48)", "0–9 minimal · 10–19 mild · 20–29 moderate · 30–48 severe psychological distress")],
        "pt": [("PHQ-9 ≥ 10", "Sintomas depressivos moderados a graves (5–9 leve, 10–14 moderado, 15–19 mod. grave, 20–27 grave)"), ("GAD-7 ≥ 10", "Ansiedade moderada a grave (5–9 leve, 10–14 moderada, 15–21 grave)"), ("PHQ-ADS (0–48)", "0–9 mínimo · 10–19 leve · 20–29 moderado · 30–48 sofrimento psicológico grave")],
        "fr": [("PHQ-9 ≥ 10", "Dépression modérée à sévère (5–9 légère, 10–14 modérée, 15–19 mod. sévère, 20–27 sévère)"), ("GAD-7 ≥ 10", "Anxiété modérée à sévère (5–9 légère, 10–14 modérée, 15–21 sévère)"), ("PHQ-ADS (0–48)", "0–9 minimal · 10–19 léger · 20–29 modéré · 30–48 détresse psychologique sévère")],
    }
    for lang, (out, url, title, pt, pd) in comb_meta.items():
        items = [x["t"] for x in DATA[lang]["phq_gad"]["items"]]
        splits = {0: "Part A — PHQ-9" if lang == "en" else ("Parte A — PHQ-9" if lang == "pt" else "Partie A — PHQ-9"),
                  9: "Part B — GAD-7" if lang == "en" else ("Parte B — GAD-7" if lang == "pt" else "Partie B — GAD-7")}
        specs.append({
            "out": out, "lang": lang, "code": "PHQ-9 + GAD-7", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": phq_prompt[lang], "items": items, "options": phq_opts[lang], "values": [0, 1, 2, 3],
            "section_splits": splits, "scoring_html": comb_rule[lang], "bands": comb_bands[lang],
            "worksheet": [("PHQ-9", "1 – 9"), ("GAD-7", "10 – 16"), ("PHQ-ADS", "PHQ-9 + GAD-7")], "clinical": True,
            "ref": "Kroenke, K., Wu, J., Yu, Z., Bair, M. J., Kean, J., Stump, T., & Monahan, P. O. (2016). Patient Health Questionnaire Anxiety and Depression Scale: Initial validation in three clinical trials. Psychosomatic Medicine, 78(6), 716–727.",
        })

    # 4. DASS-21 (4 langs)
    dass = DATA["clinical"]["dass21"]
    dass_meta = {
        "es": ("descargas/DASS-21_Escala_Depresion_Ansiedad_Estres_PDF_BIVEC.pdf", "/test-dass-21/", "Escala DASS-21 (Depresión, Ansiedad y Estrés)", "Test DASS-21 en Español PDF Imprimible + Clave | BIVEC", "Cuestionario DASS-21 imprimible con multiplicación ×2 y baremos Lovibond."),
        "en": ("en/downloads/DASS-21_Questionnaire_Scoring_Key_PDF_BIVEC.pdf", "/en/dass-21-test/", "DASS-21 (Depression, Anxiety & Stress Scale)", "DASS-21 Printable PDF + Scoring Key | BIVEC Open Lab", "Public-domain DASS-21 questionnaire with ×2 subscale key and severity bands."),
        "pt": ("pt/arquivos/DASS-21_Escala_Depressao_Ansiedade_Estresse_PDF_BIVEC.pdf", "/pt/teste-dass-21/", "Escala DASS-21 (Depressão, Ansiedade e Estresse)", "DASS-21 em Português PDF Imprimível + Correção | BIVEC", "Questionário DASS-21 imprimível com regra ×2 e faixas de gravidade."),
        "fr": ("fr/fichiers/DASS-21_Echelle_Depression_Anxiete_Stress_PDF_BIVEC.pdf", "/fr/test-dass-21/", "Échelle DASS-21 (Dépression, Anxiété et Stress)", "DASS-21 en Français PDF Imprimable + Cotation | BIVEC", "Questionnaire DASS-21 imprimable avec cotation ×2 et seuils cliniques."),
    }
    dass_rule = {
        "es": "Cada ítem puntúa de 0 a 3. Suma los 7 ítems de cada subescala y <strong>multiplica cada suma por 2</strong> (para equivalencia con DASS-42, rango 0–42 por subescala):<br/>• <strong>Depresión (D):</strong> ítems 3, 5, 10, 13, 16, 17, 21 (×2)<br/>• <strong>Ansiedad (A):</strong> ítems 2, 4, 7, 9, 15, 19, 20 (×2)<br/>• <strong>Estrés (S):</strong> ítems 1, 6, 8, 11, 12, 14, 18 (×2)",
        "en": "Each item scores 0–3. Sum the 7 items per subscale and <strong>multiply each sum by 2</strong> (DASS-42 equivalence, range 0–42 per subscale):<br/>• <strong>Depression (D):</strong> items 3, 5, 10, 13, 16, 17, 21 (×2)<br/>• <strong>Anxiety (A):</strong> items 2, 4, 7, 9, 15, 19, 20 (×2)<br/>• <strong>Stress (S):</strong> items 1, 6, 8, 11, 12, 14, 18 (×2)",
        "pt": "Cada item varia de 0 a 3. Some os 7 itens de cada subescala e <strong>multiplique cada soma por 2</strong> (equivalência DASS-42, faixa 0–42):<br/>• <strong>Depressão (D):</strong> itens 3, 5, 10, 13, 16, 17, 21 (×2)<br/>• <strong>Ansiedade (A):</strong> itens 2, 4, 7, 9, 15, 19, 20 (×2)<br/>• <strong>Estresse (S):</strong> itens 1, 6, 8, 11, 12, 14, 18 (×2)",
        "fr": "Chaque item est coté de 0 à 3. Additionnez les 7 items de chaque sous-échelle puis <strong>multipliez chaque somme par 2</strong> (équivalence DASS-42, 0–42) :<br/>• <strong>Dépression (D) :</strong> items 3, 5, 10, 13, 16, 17, 21 (×2)<br/>• <strong>Anxiété (A) :</strong> items 2, 4, 7, 9, 15, 19, 20 (×2)<br/>• <strong>Stress (S) :</strong> items 1, 6, 8, 11, 12, 14, 18 (×2)",
    }
    dass_bands = {
        "es": [("Depresión (×2)", "0–9 Normal · 10–13 Leve · 14–20 Moderado · 21–27 Severo · ≥28 Extremadamente severo"), ("Ansiedad (×2)", "0–7 Normal · 8–9 Leve · 10–14 Moderado · 15–19 Severo · ≥20 Extremadamente severo"), ("Estrés (×2)", "0–14 Normal · 15–18 Leve · 19–25 Moderado · 26–33 Severo · ≥34 Extremadamente severo")],
        "en": [("Depression (×2)", "0–9 Normal · 10–13 Mild · 14–20 Moderate · 21–27 Severe · ≥28 Extremely Severe"), ("Anxiety (×2)", "0–7 Normal · 8–9 Mild · 10–14 Moderate · 15–19 Severe · ≥20 Extremely Severe"), ("Stress (×2)", "0–14 Normal · 15–18 Mild · 19–25 Moderate · 26–33 Severe · ≥34 Extremely Severe")],
        "pt": [("Depressão (×2)", "0–9 Normal · 10–13 Leve · 14–20 Moderado · 21–27 Grave · ≥28 Extremamente grave"), ("Ansiedade (×2)", "0–7 Normal · 8–9 Leve · 10–14 Moderado · 15–19 Grave · ≥20 Extremamente grave"), ("Estresse (×2)", "0–14 Normal · 15–18 Leve · 19–25 Moderado · 26–33 Grave · ≥34 Extremamente grave")],
        "fr": [("Dépression (×2)", "0–9 Normal · 10–13 Léger · 14–20 Modéré · 21–27 Sévère · ≥28 Extrêmement sévère"), ("Anxiété (×2)", "0–7 Normal · 8–9 Léger · 10–14 Modéré · 15–19 Sévère · ≥20 Extrêmement sévère"), ("Stress (×2)", "0–14 Normal · 15–18 Léger · 19–25 Modéré · 26–33 Sévère · ≥34 Extrêmement sévère")],
    }
    for lang, (out, url, title, pt, pd) in dass_meta.items():
        specs.append({
            "out": out, "lang": lang, "code": "DASS-21", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": dass["prompt"][lang], "items": dass["items"][lang],
            "options": dass["opts"][lang], "values": [0, 1, 2, 3],
            # Sin invitar a hacerlo en línea: el DASS-21 solo se ofrece en PDF.
            "cta": {"es": "Cómo se puntúa y quién puede aplicarlo:", "en": "How to score it and who can administer it:", "pt": "Como pontuar e quem pode aplicar:", "fr": "Cotation et conditions de passation :"}[lang] + f" <strong>https://somosbivec.com{url}</strong>",
            "scoring_html": dass_rule[lang], "bands": dass_bands[lang],
            "worksheet": [("D (×2)", "3, 5, 10, 13, 16, 17, 21"), ("A (×2)", "2, 4, 7, 9, 15, 19, 20"), ("S (×2)", "1, 6, 8, 11, 12, 14, 18")],
            "clinical": True,
            "ref": "Lovibond, S. H., & Lovibond, P. F. (1995). Manual for the Depression Anxiety Stress Scales (2nd ed.). Psychology Foundation of Australia.",
        })

    # 5. PCL-5 (4 langs)
    pcl = DATA["clinical"]["pcl5"]
    pcl_meta = {
        "es": ("descargas/PCL-5_Escala_TEPT_DSM5_Espanol_PDF_BIVEC.pdf", "/test-pcl-5/", "Lista PCL-5 de Estrés Postraumático (DSM-5)", "Test PCL-5 en Español PDF Imprimible + Clave DSM-5 | BIVEC", "Lista PCL-5 de 20 ítems imprimible con clústeres B–E y corte 31–33."),
        "en": ("en/downloads/PCL-5_PTSD_Checklist_DSM5_Printable_PDF_BIVEC.pdf", "/en/pcl-5-ptsd-test/", "PCL-5 PTSD Checklist for DSM-5", "PCL-5 Printable PDF + DSM-5 Scoring Key | BIVEC", "Public-domain 20-item PCL-5 questionnaire with B–E cluster scoring key."),
        "pt": ("pt/arquivos/PCL-5_Escala_TEPT_DSM5_Portugues_PDF_BIVEC.pdf", "/pt/teste-pcl-5/", "Escala PCL-5 de TEPT pelo DSM-5", "PCL-5 em Português PDF Imprimível + Correção | BIVEC", "Escala PCL-5 de 20 itens imprimível com critérios B–E do DSM-5."),
        "fr": ("fr/fichiers/PCL-5_Echelle_TSPT_DSM5_Francais_PDF_BIVEC.pdf", "/fr/test-pcl-5/", "Échelle PCL-5 de TSPT selon le DSM-5", "PCL-5 en Français PDF Imprimable + Cotation | BIVEC", "Échelle PCL-5 de 20 items imprimable avec critères B–E du DSM-5."),
    }
    pcl_rule = {
        "es": "Suma los 20 ítems (0 a 4 cada uno, rango <strong>0 a 80</strong>).<br/>• <strong>Punto de corte provisional:</strong> 31–33 sugiere TEPT probable (valorar entrevista CAPS-5).<br/>• <strong>Regla DSM-5 por clúster (ítem ≥ 2 = presente):</strong> ≥1 en B (1–5), ≥1 en C (6–7), ≥2 en D (8–14) y ≥2 en E (15–20).",
        "en": "Sum all 20 items (0–4 each; total range <strong>0 to 80</strong>).<br/>• <strong>Provisional cut-off:</strong> 31–33 suggests probable PTSD (follow up with CAPS-5).<br/>• <strong>DSM-5 cluster rule (item ≥ 2 = endorsed):</strong> ≥1 in B (1–5), ≥1 in C (6–7), ≥2 in D (8–14), and ≥2 in E (15–20).",
        "pt": "Some os 20 itens (0 a 4 cada; escore total <strong>0 a 80</strong>).<br/>• <strong>Ponto de corte provisório:</strong> 31–33 sugere provável TEPT (confirmar com entrevista clínica).<br/>• <strong>Regra DSM-5 por agrupamento (item ≥ 2 = presente):</strong> ≥1 em B (1–5), ≥1 em C (6–7), ≥2 em D (8–14) e ≥2 em E (15–20).",
        "fr": "Additionnez les 20 items (0 à 4 chacun ; total <strong>0 à 80</strong>).<br/>• <strong>Seuil provisoire :</strong> 31–33 évoque un TSPT probable (entretien clinique recommandé).<br/>• <strong>Règle DSM-5 (item ≥ 2 = présent) :</strong> ≥1 en B (1–5), ≥1 en C (6–7), ≥2 en D (8–14) et ≥2 en E (15–20).",
    }
    pcl_bands = {
        "es": [("0 – 30", "Por debajo del punto de corte provisional"), ("31 – 32", "Zona limítrofe · Valorar seguimiento clínico"), ("33 – 80", "Tamizaje positivo provisional (o cumplimiento de 4 clústeres B–E)")],
        "en": [("0 – 30", "Below provisional PTSD cut-off"), ("31 – 32", "Borderline range · Clinical review advised"), ("33 – 80", "Provisional positive screen (or DSM-5 B–E cluster rule met)")],
        "pt": [("0 – 30", "Abaixo do ponto de corte provisório"), ("31 – 32", "Faixa limítrofe · Recomenda-se avaliação clínica"), ("33 – 80", "Triagem positiva provisória (ou critérios B–E atendidos)")],
        "fr": [("0 – 30", "En dessous du seuil provisoire de TSPT"), ("31 – 32", "Zone limite · Évaluation clinique conseillée"), ("33 – 80", "Dépistage positif provisoire (ou critères B–E satisfaits)")],
    }
    for lang, (out, url, title, pt, pd) in pcl_meta.items():
        specs.append({
            "out": out, "lang": lang, "code": "PCL-5", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": pcl["prompt"][lang], "items": pcl["items"][lang],
            "options": pcl["opts"][lang], "values": [0, 1, 2, 3, 4],
            "scoring_html": pcl_rule[lang], "bands": pcl_bands[lang],
            "worksheet": [("Cluster B", "1 – 5 (≥1 item ≥2)"), ("Cluster C", "6 – 7 (≥1 item ≥2)"), ("Cluster D", "8 – 14 (≥2 items ≥2)"), ("Cluster E", "15 – 20 (≥2 items ≥2)"), ("PCL-5 Total", "1 – 20 (0–80)")],
            "clinical": True,
            "ref": "Weathers, F. W., Litz, B. T., Keane, T. M., Palmieri, P. A., Marx, B. P., & Schnurr, P. P. (2013). The PTSD Checklist for DSM-5 (PCL-5). National Center for PTSD.",
        })

    # 6. GDS-15 (4 langs)
    gds = DATA["clinical"]["gds15"]
    gds_meta = {
        "es": ("descargas/GDS-15_Escala_Yesavage_Depresion_Geriatrica_PDF_BIVEC.pdf", "/test-gds-15/", "Escala de Depresión Geriátrica de Yesavage (GDS-15)", "Escala GDS-15 Yesavage PDF Imprimible + Clave | BIVEC", "Escala GDS-15 de 15 preguntas Sí/No con clave de ítems inversos."),
        "en": ("en/downloads/GDS-15_Geriatric_Depression_Scale_PDF_BIVEC.pdf", "/en/gds-15-geriatric-depression-scale/", "Yesavage Geriatric Depression Scale (GDS-15)", "GDS-15 Printable PDF + Scoring Key | BIVEC Open Lab", "Public-domain 15-item Yesavage GDS-15 printable scale and scoring key."),
        "pt": ("pt/arquivos/GDS-15_Escala_Depressao_Geriatrica_Yesavage_PDF_BIVEC.pdf", "/pt/teste-gds-15/", "Escala de Depressão Geriátrica de Yesavage (GDS-15)", "GDS-15 Yesavage em Português PDF Imprimível | BIVEC", "Escala GDS-15 de 15 perguntas Sim/Não com folha de correção."),
        "fr": ("fr/fichiers/GDS-15_Echelle_Depression_Geriatrique_Yesavage_PDF_BIVEC.pdf", "/fr/test-gds-15/", "Échelle de Dépression Gériatrique de Yesavage (GDS-15)", "GDS-15 Yesavage en Français PDF Imprimable | BIVEC", "Échelle GDS-15 imprimable Oui/Non avec grille de cotation."),
    }
    gds_opts = {"es": ["Sí", "No"], "en": ["Yes", "No"], "pt": ["Sim", "Não"], "fr": ["Oui", "Non"]}
    gds_vals = {"es": ["S", "N"], "en": ["Y", "N"], "pt": ["S", "N"], "fr": ["O", "N"]}
    gds_rule = {
        "es": "Asigna <strong>1 punto</strong> por cada respuesta indicativa de depresión (rango 0–15):<br/>• <strong>Ítems inversos (1 punto si responde NO):</strong> 1, 5, 7, 11 y 13.<br/>• <strong>Ítems directos (1 punto si responde SÍ):</strong> 2, 3, 4, 6, 8, 9, 10, 12, 14 y 15.",
        "en": "Award <strong>1 point</strong> per depressive response (range 0–15):<br/>• <strong>Reverse items (1 point for NO):</strong> 1, 5, 7, 11, and 13.<br/>• <strong>Direct items (1 point for YES):</strong> 2, 3, 4, 6, 8, 9, 10, 12, 14, and 15.",
        "pt": "Atribua <strong>1 ponto</strong> por resposta indicativa de depressão (faixa 0–15):<br/>• <strong>Itens invertidos (1 ponto para NÃO):</strong> 1, 5, 7, 11 e 13.<br/>• <strong>Itens diretos (1 ponto para SIM):</strong> 2, 3, 4, 6, 8, 9, 10, 12, 14 e 15.",
        "fr": "Attribuez <strong>1 point</strong> par réponse dépressive (score 0–15) :<br/>• <strong>Items inversés (1 point pour NON) :</strong> 1, 5, 7, 11 et 13.<br/>• <strong>Items directs (1 point pour OUI) :</strong> 2, 3, 4, 6, 8, 9, 10, 12, 14 et 15.",
    }
    gds_bands = {
        "es": [("0 – 4", "Normal (sin indicadores de depresión geriátrica)"), ("5 – 8", "Depresión leve · Sugiere valoración clínica"), ("9 – 11", "Depresión moderada"), ("12 – 15", "Depresión severa")],
        "en": [("0 – 4", "Normal (no significant depressive symptoms)"), ("5 – 8", "Mild depression · Clinical follow-up suggested"), ("9 – 11", "Moderate depression"), ("12 – 15", "Severe depression")],
        "pt": [("0 – 4", "Normal (sem indicativos de depressão)"), ("5 – 8", "Depressão leve · Sugere avaliação clínica"), ("9 – 11", "Depressão moderada"), ("12 – 15", "Depressão grave")],
        "fr": [("0 – 4", "Normal (absence de symptomatologie dépressive)"), ("5 – 8", "Dépression légère · Évaluation clinique conseillée"), ("9 – 11", "Dépression modérée"), ("12 – 15", "Dépression sévère")],
    }
    for lang, (out, url, title, pt, pd) in gds_meta.items():
        specs.append({
            "out": out, "lang": lang, "code": "GDS-15", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": gds["prompt"][lang], "items": gds["items"][lang],
            "options": gds_opts[lang], "values": gds_vals[lang],
            "scoring_html": gds_rule[lang], "bands": gds_bands[lang],
            "worksheet": [("Reverse (NO=1)", "1, 5, 7, 11, 13"), ("Direct (YES=1)", "2, 3, 4, 6, 8, 9, 10, 12, 14, 15"), ("GDS-15 Total", "0 – 15")],
            "clinical": True,
            "ref": "Sheikh, J. I., & Yesavage, J. A. (1986). Geriatric Depression Scale (GDS): Recent evidence and development of a shorter version. Clinical Gerontologist, 5(1–2), 165–173.",
        })

    # 7. WHO-5 (4 langs)
    who5 = DATA["wellbeing"]["who5"]
    who5_meta = {
        "es": ("descargas/WHO-5_Indice_Bienestar_OMS_Espanol_PDF_BIVEC.pdf", "/indice-bienestar-who-5/", "Índice de Bienestar de la OMS (WHO-5)", "Índice WHO-5 OMS en Español PDF Imprimible | BIVEC", "Cuestionario WHO-5 de 5 ítems con conversión ×4 (0–100) y corte ≤50."),
        "en": ("en/downloads/WHO-5_Well_Being_Index_Printable_PDF_BIVEC.pdf", "/en/who-5-well-being-index/", "WHO-5 Well-Being Index", "WHO-5 Well-Being Index Printable PDF + Key | BIVEC", "5-item WHO-5 questionnaire with ×4 percentage scoring guide."),
        "pt": ("pt/arquivos/WHO-5_Indice_Bem_Estar_OMS_PDF_BIVEC.pdf", "/pt/indice-bem-estar-who-5/", "Índice de Bem-Estar da OMS (WHO-5)", "WHO-5 OMS em Português PDF Imprimível | BIVEC", "Questionário WHO-5 de 5 itens com conversão ×4 (0–100) e corte ≤50."),
        "fr": ("fr/fichiers/WHO-5_Indice_Bien_Etre_OMS_PDF_BIVEC.pdf", "/fr/indice-bien-etre-who-5/", "Indice de Bien-Être de l'OMS (WHO-5)", "WHO-5 OMS en Français PDF Imprimable | BIVEC", "Questionnaire WHO-5 à 5 items avec conversion ×4 (0–100) et seuil ≤50."),
    }
    who5_rule = {
        "es": "Suma los 5 ítems (0 a 5 cada uno; suma bruta <strong>0 a 25</strong>) y <strong>multiplica por 4</strong> para obtener el porcentaje de bienestar (<strong>0 a 100</strong>). Un cambio de ≥ 10 puntos porcentuales indica variación clínicamente significativa.",
        "en": "Sum all 5 items (0–5 each; raw sum <strong>0 to 25</strong>) and <strong>multiply by 4</strong> to obtain the percentage score (<strong>0 to 100</strong>). A 10-point percentage change indicates clinically meaningful change.",
        "pt": "Some os 5 itens (0 a 5 cada; soma bruta <strong>0 a 25</strong>) e <strong>multiplique por 4</strong> para obter o percentual de bem-estar (<strong>0 a 100</strong>). Variação ≥ 10 pontos indica mudança clinicamente relevante.",
        "fr": "Additionnez les 5 items (0 à 5 chacun ; score brut <strong>0 à 25</strong>) et <strong>multipliez par 4</strong> pour obtenir le pourcentage (<strong>0 à 100</strong>). Une variation ≥ 10 points traduit un changement significatif.",
    }
    who5_bands = {
        "es": [("0 – 28 % (bruto 0–7)", "Bienestar muy bajo · Fuerte indicación de tamizaje de depresión (PHQ-9)"), ("29 – 50 % (bruto 8–12)", "Bienestar bajo (corte OMS ≤ 50 %) · Recomienda exploración adicional"), ("51 – 72 % (bruto 13–18)", "Bienestar moderado / aceptable"), ("73 – 100 % (bruto 19–25)", "Bienestar emocional elevado")],
        "en": [("0 – 28% (raw 0–7)", "Very low well-being · Strong indication for depression screening (PHQ-9)"), ("29 – 50% (raw 8–12)", "Low well-being (WHO cut-off ≤ 50%) · Further screening advised"), ("51 – 72% (raw 13–18)", "Moderate / satisfactory well-being"), ("73 – 100% (raw 19–25)", "High emotional well-being")],
        "pt": [("0 – 28% (bruto 0–7)", "Bem-estar muito baixo · Forte indicação de triagem de depressão (PHQ-9)"), ("29 – 50% (bruto 8–12)", "Bem-estar baixo (corte OMS ≤ 50%) · Recomenda investigação adicional"), ("51 – 72% (bruto 13–18)", "Bem-estar moderado / satisfatório"), ("73 – 100% (bruto 19–25)", "Bem-estar emocional elevado")],
        "fr": [("0 – 28 % (brut 0–7)", "Bien-être très faible · Dépistage dépressif recommandé (PHQ-9)"), ("29 – 50 % (brut 8–12)", "Bien-être faible (seuil OMS ≤ 50 %) · Exploration complémentaire"), ("51 – 72 % (brut 13–18)", "Bien-être modéré / satisfaisant"), ("73 – 100 % (brut 19–25)", "Bien-être émotionnel élevé")],
    }
    for lang, (out, url, title, pt, pd) in who5_meta.items():
        specs.append({
            "out": out, "lang": lang, "code": "WHO-5", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": who5["prompt"][lang], "items": who5["items"][lang],
            "options": who5["opts"][lang], "values": [0, 1, 2, 3, 4, 5],
            "scoring_html": who5_rule[lang], "bands": who5_bands[lang],
            "worksheet": [("WHO-5 (raw × 4)", "1 – 5 (0–25 → ×4 = 0–100%)")], "clinical": False,
            "ref": "World Health Organization. (2024). The World Health Organization-Five Well-Being Index (WHO-5). Topp, C. W., Østergaard, S. D., Søndergaard, S., & Bech, P. (2015). The WHO-5 Well-Being Index: A systematic review of the literature. Psychotherapy and Psychosomatics, 84(3), 167–176.",
        })

    # 8. SWLS (4 langs)
    swls = DATA["wellbeing"]["swls"]
    swls_meta = {
        "es": ("descargas/SWLS_Escala_Satisfaccion_Vida_Diener_PDF_BIVEC.pdf", "/escala-satisfaccion-vida/", "Escala de Satisfacción con la Vida (SWLS · Diener)", "Escala SWLS Diener en Español PDF Imprimible | BIVEC", "Escala SWLS de 5 ítems (1–7) con las 7 bandas oficiales de Diener."),
        "en": ("en/downloads/SWLS_Satisfaction_With_Life_Scale_PDF_BIVEC.pdf", "/en/satisfaction-with-life-scale-swls/", "Satisfaction With Life Scale (SWLS · Diener)", "SWLS Printable PDF + Diener Scoring Key | BIVEC", "Public-domain 5-item Satisfaction With Life Scale and 7 official bands."),
        "pt": ("pt/arquivos/SWLS_Escala_Satisfacao_Vida_Diener_PDF_BIVEC.pdf", "/pt/escala-satisfacao-vida-swls/", "Escala de Satisfação com a Vida (SWLS · Diener)", "SWLS Diener em Português PDF Imprimível | BIVEC", "Escala SWLS de 5 itens (1–7) com as 7 faixas oficiais de Diener."),
        "fr": ("fr/fichiers/SWLS_Echelle_Satisfaction_Vie_Diener_PDF_BIVEC.pdf", "/fr/echelle-satisfaction-vie-swls/", "Échelle de Satisfaction de Vie (SWLS · Diener)", "SWLS Diener en Français PDF Imprimable | BIVEC", "Échelle SWLS à 5 items (1–7) avec les 7 niveaux officiels de Diener."),
    }
    swls_rule = {
        "es": "Todos los ítems son directos (1 = Totalmente en desacuerdo a 7 = Totalmente de acuerdo). Suma los 5 ítems. Rango total: <strong>5 a 35</strong> (punto neutro = 20).",
        "en": "All 5 items are directly scored (1 = Strongly disagree to 7 = Strongly agree). Sum all 5 items. Total range: <strong>5 to 35</strong> (neutral point = 20).",
        "pt": "Todos os 5 itens têm pontuação direta (1 = Discordo totalmente a 7 = Concordo totalmente). Some os 5 itens. Faixa total: <strong>5 a 35</strong> (ponto neutro = 20).",
        "fr": "Les 5 items sont cotés directement (1 = Fortement en désaccord à 7 = Fortement d'accord). Additionnez les 5 items. Total : <strong>5 à 35</strong> (point neutre = 20).",
    }
    swls_bands = {
        "es": [("31 – 35", "Extremadamente satisfecho/a"), ("26 – 30", "Satisfecho/a"), ("21 – 25", "Ligeramente satisfecho/a"), ("20", "Neutro"), ("15 – 19", "Ligeramente insatisfecho/a"), ("10 – 14", "Insatisfecho/a"), ("5 – 9", "Extremadamente insatisfecho/a")],
        "en": [("31 – 35", "Extremely satisfied"), ("26 – 30", "Satisfied"), ("21 – 25", "Slightly satisfied"), ("20", "Neutral"), ("15 – 19", "Slightly dissatisfied"), ("10 – 14", "Dissatisfied"), ("5 – 9", "Extremely dissatisfied")],
        "pt": [("31 – 35", "Extremamente satisfeito(a)"), ("26 – 30", "Satisfeito(a)"), ("21 – 25", "Ligeiramente satisfeito(a)"), ("20", "Neutro"), ("15 – 19", "Ligeiramente insatisfeito(a)"), ("10 – 14", "Insatisfeito(a)"), ("5 – 9", "Extremamente insatisfeito(a)")],
        "fr": [("31 – 35", "Extrêmement satisfait(e)"), ("26 – 30", "Satisfait(e)"), ("21 – 25", "Légèrement satisfait(e)"), ("20", "Neutre"), ("15 – 19", "Légèrement insatisfait(e)"), ("10 – 14", "Insatisfait(e)"), ("5 – 9", "Extrêmement insatisfait(e)")],
    }
    for lang, (out, url, title, pt, pd) in swls_meta.items():
        specs.append({
            "out": out, "lang": lang, "code": "SWLS", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": swls["prompt"][lang], "items": swls["items"][lang],
            "options": [str(k) for k in range(1, 8)], "values": [1, 2, 3, 4, 5, 6, 7], "leyenda": swls["opts"][lang],
            "scoring_html": swls_rule[lang],
            "bands": swls_bands[lang],
            "worksheet": [("SWLS Total", "1 – 5 (range 5–35)")], "clinical": False,
            "ref": "Diener, E., Emmons, R. A., Larsen, R. J., & Griffin, S. (1985). The Satisfaction With Life Scale. Journal of Personality Assessment, 49(1), 71–75.",
        })

    # 9. Rosenberg RSES-10 (EN, PT, FR; ES already exists at escala-rosenberg/archivos/...)
    rses_meta = {
        "en": ("en/downloads/Rosenberg_Self_Esteem_Scale_RSES10_PDF_BIVEC.pdf", "/en/rosenberg-self-esteem-scale/", "Rosenberg Self-Esteem Scale (RSES-10)", "Rosenberg Self-Esteem Scale Printable PDF + Key | BIVEC", "Public-domain 10-item Rosenberg scale with reverse-scoring worksheet."),
        "pt": ("pt/arquivos/Escala_Autoestima_Rosenberg_RSES10_PDF_BIVEC.pdf", "/pt/escala-rosenberg/", "Escala de Autoestima de Rosenberg (RSES-10)", "Escala de Rosenberg em Português PDF Imprimível | BIVEC", "Escala de Autoestima de Rosenberg (10 itens) para imprimir com correção."),
        "fr": ("fr/fichiers/Echelle_Estime_de_Soi_Rosenberg_RSES10_PDF_BIVEC.pdf", "/fr/echelle-estime-de-soi-rosenberg/", "Échelle d'Estime de Soi de Rosenberg (RSES-10)", "Échelle de Rosenberg en Français PDF Imprimable | BIVEC", "Échelle d'estime de soi de Rosenberg (10 items) imprimable avec cotation."),
    }
    rses_rule = {
        "en": "Items 1, 2, 4, 6, 7 are direct (1–4). <strong>Reverse-scored items (3, 5, 8, 9, 10):</strong> subtract response from 5 (1→4, 2→3, 3→2, 4→1). Total range: <strong>10 to 40</strong>.",
        "pt": "Itens 1, 2, 4, 6 e 7 têm pontuação direta (1–4). <strong>Itens invertidos (3, 5, 8, 9 e 10):</strong> subtraia a resposta de 5 (1→4, 2→3, 3→2, 4→1). Total: <strong>10 a 40</strong>.",
        "fr": "Items 1, 2, 4, 6 et 7 : cotation directe (1–4). <strong>Items inversés (3, 5, 8, 9 et 10) :</strong> soustrayez la réponse de 5 (1→4, 2→3, 3→2, 4→1). Score total : <strong>10 à 40</strong>.",
    }
    rses_bands = {
        "en": [("30 – 40", "High self-esteem"), ("26 – 29", "Normal / moderate self-esteem"), ("10 – 25", "Low self-esteem · Explore contributing factors")],
        "pt": [("30 – 40", "Autoestima elevada"), ("26 – 29", "Autoestima média / adequada"), ("10 – 25", "Autoestima baixa · Recomenda-se explorar fatores associados")],
        "fr": [("30 – 40", "Estime de soi élevée"), ("26 – 29", "Estime de soi moyenne / équilibrée"), ("10 – 25", "Estime de soi faible · Explorer les facteurs associés")],
    }
    for lang, (out, url, title, pt, pd) in rses_meta.items():
        r = DATA[lang]["rses"]
        opts = [o["l"] if isinstance(o, dict) else o for o in r["options"]]
        specs.append({
            "out": out, "lang": lang, "code": "RSES-10", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": r.get("prompt") or "O quanto você concorda com cada frase?",
            "items": [x["t"] for x in r["items"]], "options": opts, "values": [1, 2, 3, 4],
            "scoring_html": rses_rule[lang], "bands": rses_bands[lang],
            "worksheet": [("Direct", "1, 2, 4, 6, 7"), ("Reversed (5−x)", "3, 5, 8, 9, 10"), ("RSES-10 Total", "10 – 40")],
            "clinical": False,
            "ref": r["ref"],
        })

    # 10. CBI-19 Burnout (EN, PT, FR; ES already exists at test-burnout-cbi/archivos/...)
    cbi_meta = {
        "en": ("en/downloads/CBI-19_Copenhagen_Burnout_Inventory_PDF_BIVEC.pdf", "/en/burnout-test-cbi/", "Copenhagen Burnout Inventory (CBI-19)", "CBI-19 Burnout Inventory Printable PDF + Key | BIVEC", "19-item Copenhagen Burnout Inventory (Personal, Work, Client)."),
        "pt": ("pt/arquivos/CBI-19_Inventario_Burnout_Copenhague_PDF_BIVEC.pdf", "/pt/burnout-laboral/", "Inventário de Burnout de Copenhague (CBI-19)", "CBI-19 Burnout em Português PDF Imprimível | BIVEC", "Inventário CBI-19 (Pessoal, Trabalho e Clientes) com fórmula 0–100."),
        "fr": ("fr/fichiers/CBI-19_Inventaire_Burnout_Copenhague_PDF_BIVEC.pdf", "/fr/test-burnout-cbi/", "Inventaire de Burnout de Copenhague (CBI-19)", "CBI-19 Burnout en Français PDF Imprimable | BIVEC", "Inventaire CBI-19 (Personnel, Travail, Usagers) imprimable avec cotation."),
    }
    cbi_rule = {
        "en": "Recode responses to 0–100: <strong>Always/Very high = 100, Often/High = 75, Sometimes/Somewhat = 50, Seldom/Low = 25, Never/Very low = 0</strong>. <strong>Reverse item 13 only</strong> (100↔0, 75↔25). Average each subscale separately: Personal (1–6), Work (7–13), Client (14–19).",
        "pt": "Converta as respostas para 0–100: <strong>Sempre/Muito alto = 100, Frequentemente/Alto = 75, Às vezes/Moderado = 50, Raramente/Baixo = 25, Nunca/Muito baixo = 0</strong>. <strong>Inverta somente o item 13</strong> (100↔0, 75↔25). Calcule a média de cada dimensão: Pessoal (1–6), Trabalho (7–13), Clientes (14–19).",
        "fr": "Recodez de 0 à 100 : <strong>Toujours/Très élevé = 100, Souvent/Élevé = 75, Parfois/Modéré = 50, Rarement/Faible = 25, Jamais/Très faible = 0</strong>. <strong>Inversez uniquement l'item 13</strong> (100↔0, 75↔25). Calculez la moyenne par dimension : Personnel (1–6), Travail (7–13), Usagers (14–19).",
    }
    cbi_bands = {
        "en": [("0 – 49", "Low burnout risk"), ("50 – 74", "Moderate burnout (Kristensen threshold ≥ 50)"), ("75 – 99", "High burnout · Preventive action recommended"), ("100", "Severe exhaustion")],
        "pt": [("0 – 49", "Baixo risco de burnout"), ("50 – 74", "Burnout moderado (limiar de Kristensen ≥ 50)"), ("75 – 99", "Burnout elevado · Ação preventiva recomendada"), ("100", "Exaustão grave")],
        "fr": [("0 – 49", "Risque faible d'épuisement"), ("50 – 74", "Burnout modéré (seuil de Kristensen ≥ 50)"), ("75 – 99", "Burnout élevé · Intervention préventive conseillée"), ("100", "Épuisement sévère")],
    }
    for lang, (out, url, title, pt, pd) in cbi_meta.items():
        c = DATA[lang]["cbi"]
        fr_, de_ = [[o["l"] for o in c[k]] for k in ("optionsFreq", "optionsDeg")]
        nom = {"en": ("Personal burnout", "Work-related burnout", "Client-related burnout (only if you work with clients, patients or students)"),
               "pt": ("Burnout pessoal", "Burnout no trabalho", "Burnout com clientes (só se você atende clientes, pacientes ou alunos)"),
               "fr": ("Épuisement personnel", "Épuisement lié au travail", "Épuisement lié aux usagers (seulement si vous travaillez avec des clients, patients ou élèves)")}[lang]
        # Cada bloque lleva sus propias opciones: unas preguntas son de frecuencia y otras de intensidad.
        bloques = []
        for k, it in enumerate(c["items"]):
            if not bloques or c["items"][k - 1]["kind"] != it["kind"] or c["items"][k - 1]["s"] != it["s"]:
                nuevo = k == 0 or c["items"][k - 1]["s"] != it["s"]
                bloques.append({"desde": k, "n": 0, "titulo": nom["PB WB CB".split().index(it["s"])] if nuevo else "", "opts": fr_ if it["kind"] == "freq" else de_})
            bloques[-1]["n"] += 1
        assert [k + 1 for k, it in enumerate(c["items"]) if it["rev"]] == [13]
        opts = fr_
        specs.append({
            "out": out, "lang": lang, "code": "CBI-19", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": {"en": "Mark one option per row. The options change from one block to the next, so read the heading of each block.", "pt": "Marque uma opção por linha. As opções mudam de um bloco para outro: leia o título de cada bloco.", "fr": "Cochez une réponse par ligne. Les réponses changent d'un bloc à l'autre : lisez l'en-tête de chaque bloc."}[lang],
            "items": [x["t"] for x in c["items"]], "options": opts, "values": [100, 75, 50, 25, 0],
            "bloques": bloques, "scoring_html": cbi_rule[lang], "bands": cbi_bands[lang],
            "worksheet": [("Personal (mean)", "1 – 6"), ("Work (mean, #13 rev)", "7 – 13"), ("Client (mean)", "14 – 19")],
            "clinical": False,
            "ref": c["ref"],
        })

    # 11. Holland RIASEC 30 (EN, PT, FR; ES already exists at test-orientacion-vocacional/archivos/...)
    hol_meta = {
        "en": ("en/downloads/Holland_RIASEC_30_Career_Test_PDF_BIVEC.pdf", "/en/holland-code-career-test/", "Holland Code Career Interest Test (RIASEC · 30 Items)", "Holland RIASEC 30-Item Printable PDF + Key | BIVEC", "Public-domain O*NET Mini-IP 30-item Holland RIASEC test and 3-letter code key."),
        "pt": ("pt/arquivos/Teste_Vocacional_Holland_RIASEC_30_PDF_BIVEC.pdf", "/pt/orientacao-vocacional/", "Teste de Orientação Vocacional Holland (RIASEC · 30 Itens)", "Teste Vocacional Holland RIASEC PDF Imprimível | BIVEC", "Teste vocacional RIASEC de 30 atividades (O*NET Mini-IP) + chave 3 letras."),
        "fr": ("fr/fichiers/Test_Orientation_Holland_RIASEC_30_PDF_BIVEC.pdf", "/fr/test-holland-riasec/", "Test d'Orientation Holland (RIASEC · 30 Items)", "Test Holland RIASEC 30 Items PDF Imprimable | BIVEC", "Test d'orientation professionnelle RIASEC (O*NET Mini-IP) + grille 3 lettres."),
    }
    hol_rule = {
        "en": "Rate each activity from 1 (Strongly dislike) to 5 (Strongly like). Sum the 5 items per letter (range 5–25 each). Your <strong>3-letter Holland Code</strong> is formed by your three highest-scoring letters.",
        "pt": "Avalie cada atividade de 1 (Detestaria) a 5 (Gostaria muito). Some os 5 itens de cada letra (faixa 5–25). Seu <strong>Código de Holland de 3 letras</strong> corresponde às 3 maiores pontuações.",
        "fr": "Évaluez chaque activité de 1 (Pas du tout) à 5 (Beaucoup). Additionnez les 5 items de chaque lettre (5–25). Votre <strong>code Holland à 3 lettres</strong> correspond à vos 3 scores les plus élevés.",
    }
    hol_bands = {
        "en": [("R — Realistic", "Hands-on, mechanical, technical, outdoors, engineering"), ("I — Investigative", "Analytical, scientific, research, data, medicine"), ("A — Artistic", "Creative, design, writing, music, architecture"), ("S — Social", "Helping, teaching, healthcare, counseling, education"), ("E — Enterprising", "Leadership, business, law, persuasion, management"), ("C — Conventional", "Organization, finance, accounting, systems, precision")],
        "pt": [("R — Realista", "Prático, técnico, mecânico, campo, engenharias"), ("I — Investigativo", "Analítico, científico, pesquisa, dados, saúde"), ("A — Artístico", "Criativo, design, artes, comunicação, arquitetura"), ("S — Social", "Ensino, cuidado, psicologia, educação, atendimento"), ("E — Empreendedor", "Liderança, negócios, gestão, direito, estratégia"), ("C — Convencional", "Organização, finanças, contabilidade, dados, precisão")],
        "fr": [("R — Réaliste", "Pratique, technique, ingénierie, terrain, fabrication"), ("I — Investigateur", "Analytique, scientifique, recherche, données, médecine"), ("A — Artistique", "Créatif, design, écriture, arts, architecture"), ("S — Social", "Accompagnement, enseignement, santé, psychologie"), ("E — Entreprenant", "Leadership, gestion, commerce, droit, entrepreneuriat"), ("C — Conventionnel", "Organisation, finance, comptabilité, systèmes, rigueur")],
    }
    for lang, (out, url, title, pt, pd) in hol_meta.items():
        h = DATA[lang]["holland"]
        opts = [o["l"] if isinstance(o, dict) else o for o in h["options"]]
        # Group item numbers per RIASEC code dynamically from exact data!
        by_code = {k: [] for k in "RIASEC"}
        for idx, it in enumerate(h["items"], 1):
            by_code[it["c"]].append(str(idx))
        ws = [(f"{k}", ", ".join(by_code[k])) for k in "RIASEC"]
        specs.append({
            "out": out, "lang": lang, "code": "RIASEC-30", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": h.get("prompt") or "O quanto você gostaria de fazer este trabalho? Não pense no salário nem na formação necessária.",
            "items": [x["t"] for x in h["items"]], "options": opts, "values": [1, 2, 3, 4, 5],
            "scoring_html": hol_rule[lang], "bands": hol_bands[lang],
            "worksheet": ws, "clinical": False,
            "ref": "Rounds, J., Su, R., Lewis, P., & Rivkin, D. (2010). O*NET Interest Profiler Short Form / Mini-IP Psychometric Characteristics. U.S. Department of Labor.",
        })

    # 12. IPIP-50 Big Five Short (4 langs)
    ipip = DATA["wellbeing"]["ipip50"]
    ipip_key = DATA["ipip50Key"]
    ipip_meta = {
        "es": ("descargas/IPIP-50_Test_Big_Five_Corto_Espanol_PDF_BIVEC.pdf", "/test-big-five-rapido/", "Test de Personalidad Big Five Corto (IPIP-50)", "Test Big Five IPIP-50 en Español PDF Imprimible | BIVEC", "Test IPIP-50 de 50 ítems (Goldberg, 1992) con clave completa de 5 factores OCEAN."),
        "en": ("en/downloads/IPIP-50_Big_Five_Short_Test_PDF_BIVEC.pdf", "/en/big-five-50-short-test/", "Big Five Short Personality Test (IPIP-50)", "IPIP-50 Big Five Printable PDF + Scoring Key | BIVEC", "Public-domain 50-item IPIP Big Five marker scale with Goldberg scoring key."),
        "pt": ("pt/arquivos/IPIP-50_Teste_Big_Five_Rapido_PDF_BIVEC.pdf", "/pt/teste-big-five-rapido/", "Teste de Personalidade Big Five Rápido (IPIP-50)", "Big Five IPIP-50 em Português PDF Imprimível | BIVEC", "Teste IPIP-50 de 50 itens (Goldberg, 1992) com folha de correção OCEAN."),
        "fr": ("fr/fichiers/IPIP-50_Test_Big_Five_Rapide_PDF_BIVEC.pdf", "/fr/test-big-five-rapide/", "Test de Personnalité Big Five Rapide (IPIP-50)", "Big Five IPIP-50 en Français PDF Imprimable | BIVEC", "Test IPIP-50 à 50 items (Goldberg, 1992) imprimable avec cotation OCEAN."),
    }
    # Build exact item numbers per factor (0..4) from IPIP50_KEY
    # Check factor order in wellbeing.ipip50.factors
    fac_lists = {d: {"pos": [], "neg": []} for d in range(5)}
    for idx, k in enumerate(ipip_key, 1):
        fac_lists[k["d"]]["neg" if k["rev"] else "pos"].append(str(idx))

    ipip_rule = {
        "es": "Cada ítem puntúa de 1 a 5. Para los ítems con signo <strong>(−)</strong>, invierte el puntaje: <strong>6 − respuesta</strong> (1→5, 2→4, 3→3, 4→2, 5→1). Suma los 10 ítems de cada factor (rango 10–50) y convierte a porcentaje: <strong>((Suma − 10) / 40) × 100</strong>.",
        "en": "Each item scores 1–5. For <strong>(−) reverse-keyed items</strong>, compute <strong>6 − response</strong> (1→5, 2→4, 3→3, 4→2, 5→1). Sum the 10 items per factor (range 10–50) and convert to 0–100%: <strong>((Sum − 10) / 40) × 100</strong>.",
        "pt": "Cada item varia de 1 a 5. Nos itens com sinal <strong>(−)</strong>, inverta o escore: <strong>6 − resposta</strong> (1→5, 2→4, 3→3, 4→2, 5→1). Some os 10 itens de cada fator (10–50) e converta em percentual: <strong>((Soma − 10) / 40) × 100</strong>.",
        "fr": "Chaque item est coté de 1 à 5. Pour les items marqués <strong>(−)</strong>, inversez la note : <strong>6 − réponse</strong> (1→5, 2→4, 3→3, 4→2, 5→1). Additionnez les 10 items par facteur (10–50) puis convertissez en % : <strong>((Somme − 10) / 40) × 100</strong>.",
    }
    ipip_bands = {
        "es": [("0 – 33 % (10–23)", "Tendencia baja en el rasgo"), ("34 – 66 % (24–36)", "Tendencia intermedia / equilibrada"), ("67 – 100 % (37–50)", "Tendencia alta en el rasgo (ningún polo es 'bueno' o 'malo')")],
        "en": [("0 – 33% (10–23)", "Lower tendency on this trait"), ("34 – 66% (24–36)", "Moderate / balanced tendency"), ("67 – 100% (37–50)", "Higher tendency (Big Five traits are descriptive, not good/bad)")],
        "pt": [("0 – 33% (10–23)", "Tendência baixa no traço"), ("34 – 66% (24–36)", "Tendência intermediária / equilibrada"), ("67 – 100% (37–50)", "Tendência alta no traço (perfil descritivo, não diagnóstico)")],
        "fr": [("0 – 33 % (10–23)", "Tendance plutôt faible sur ce trait"), ("34 – 66 % (24–36)", "Tendance intermédiaire / équilibrée"), ("67 – 100 % (37–50)", "Tendance élevée (les traits Big Five sont descriptifs)")],
    }
    IPIP_FACS = {
        "es": ["Apertura / Intelecto (O)", "Responsabilidad (C)", "Extraversión (E)", "Amabilidad (A)", "Estabilidad Emocional (ES)"],
        "en": ["Openness / Intellect (O)", "Conscientiousness (C)", "Extraversion (E)", "Agreeableness (A)", "Emotional Stability (ES)"],
        "pt": ["Abertura / Intelecto (O)", "Conscienciosidade (C)", "Extroversão (E)", "Amabilidade (A)", "Estabilidade Emocional (ES)"],
        "fr": ["Ouverture / Intellect (O)", "Conscienciosité (C)", "Extraversion (E)", "Agréabilité (A)", "Stabilité Émotionnelle (ES)"],
    }
    for lang, (out, url, title, pt, pd) in ipip_meta.items():
        facs = IPIP_FACS[lang]
        ws = [(facs[d], f"+: {', '.join(fac_lists[d]['pos'])} | −: {', '.join(fac_lists[d]['neg'])}") for d in range(5)]
        specs.append({
            "out": out, "lang": lang, "code": "IPIP-50", "title": title, "pdf_title": pt, "pdf_desc": pd,
            "page_url": url, "prompt": ipip["prompt"][lang], "items": ipip["items"][lang],
            "options": ipip["opts"][lang], "values": [1, 2, 3, 4, 5],
            "two_col_50": True, "scoring_html": ipip_rule[lang], "bands": ipip_bands[lang],
            "worksheet": ws, "clinical": False,
            "ref": "Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. Psychological Assessment, 4(1), 26–42. International Personality Item Pool (ipip.ori.org).",
        })

    return specs


def main():
    specs = make_specs()
    print(f"Generating {len(specs)} tagged vector A4 PDFs...")
    manifest = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        for sp in specs:
            out_path = ROOT / sp["out"]
            out_path.parent.mkdir(parents=True, exist_ok=True)
            html_str = build_pdf_html(sp)
            page.set_content(html_str, wait_until="load")
            page.emulate_media(media="print")
            page.evaluate("() => document.fonts.ready")
            aj = page.evaluate(AJUSTA)
            print(sp["out"].split("/")[-1][:44], aj)
            assert all(a[1] <= 100 and not a[2] for a in aj), sp["out"]
            page.pdf(
                path=str(out_path),
                prefer_css_page_size=True,
                print_background=True,
                tagged=True,
            )
            sz = out_path.stat().st_size
            assert sz > 12000, f"PDF suspiciously small ({sz}B): {sp['out']}"
            manifest.append({
                "url": "/" + sp["out"],
                "page_url": sp["page_url"],
                "lang": sp["lang"],
                "code": sp["code"],
                "title": sp["title"],
                "bytes": sz,
            })
        browser.close()
    Path("/tmp/bivec_44_pdfs_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    total_mb = sum(x["bytes"] for x in manifest) / (1024 * 1024)
    print(f"DONE! Generated {len(manifest)} PDFs ({total_mb:.2f} MB total).")


if __name__ == "__main__":
    main()

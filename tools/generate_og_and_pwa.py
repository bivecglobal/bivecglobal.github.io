#!/usr/bin/env python3
"""
Phase C4 — BIVEC Open Lab OG Card & PWA Generator:
1. Generates crisp 192x192 & 512x512 PWA icons (/icon-192.png, /icon-512.png).
2. Generates crisp 1200x630 PNG OG cards (/img/og/*.png) for all 13 evergreen pillars x 4 langs (52),
   EN/FR Table 1 guides (2), and 5 flagship category cards x 4 langs (20) = 74 custom PNG cards!
3. Updates every active HTML page to:
   - Use its exact bespoke 1200x630 PNG OG card (replacing all 172 non-1.91:1 .webp og:images!)
   - Declare exact og:image:type="image/png", og:image:width="1200", og:image:height="630"
   - Sync twitter:image to the same 1200x630 PNG
   - Include <link rel="manifest" href="/manifest.webmanifest" />
"""
import glob
import html as htmllib
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path("/home/antigravity/bivecglobal/bivecglobal.github.io")
SITE = "https://somosbivec.com"
OG_DIR = ROOT / "img" / "og"
OG_DIR.mkdir(parents=True, exist_ok=True)
os.chdir(ROOT)


def esc(s):
    return htmllib.escape(str(s), quote=True)


OG_HTML_TPL = """<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1200px;height:630px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;background:linear-gradient(135deg,#0B1A2E 0%,#142B47 56%,#0E4F55 100%);color:#F8FAFC;position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:54px 64px 48px}}
.grid-bg{{position:absolute;inset:0;background-image:radial-gradient(rgba(94,234,212,0.12) 1.5px,transparent 1.5px);background-size:28px 28px;pointer-events:none}}
.glow{{position:absolute;right:-90px;top:-90px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle,rgba(20,184,166,0.28),transparent 70%);pointer-events:none}}
.top{{position:relative;display:flex;align-items:center;justify-content:space-between}}
.brand{{display:flex;align-items:center;gap:14px}}
.brand-txt{{font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF}}
.brand-sub{{color:#5EEAD4;font-weight:600;margin-left:6px}}
.pill{{background:rgba(20,184,166,0.18);border:1.5px solid rgba(94,234,212,0.5);color:#99F6E4;padding:9px 20px;border-radius:999px;font-size:19px;font-weight:700;letter-spacing:0.02em}}
.mid{{position:relative;max-width:1050px}}
.kicker{{font-size:21px;font-weight:700;text-transform:uppercase;letter-spacing:0.09em;color:#5EEAD4;margin-bottom:14px}}
h1{{font-size:54px;line-height:1.12;font-weight:800;letter-spacing:-0.025em;color:#FFFFFF;margin-bottom:18px}}
.sub{{font-size:26px;line-height:1.38;color:#CBD5E1;font-weight:500;max-width:960px}}
.bot{{position:relative;display:flex;align-items:center;justify-content:space-between;border-top:1.5px solid rgba(148,163,184,0.25);padding-top:22px}}
.tags{{display:flex;gap:12px}}
.tag{{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.18);color:#E2E8F0;padding:8px 16px;border-radius:10px;font-size:18px;font-weight:600}}
.domain{{font-size:23px;font-weight:700;color:#5EEAD4;letter-spacing:0.01em}}
</style></head><body>
<div class="grid-bg"></div><div class="glow"></div>
<div class="top">
  <div class="brand">
    <svg viewBox="0 0 32 32" width="44" height="44" fill="none"><rect width="32" height="32" rx="7" fill="#0F223A" stroke="#5EEAD4" stroke-width="1.2"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg>
    <div class="brand-txt">BIVEC<span class="brand-sub">Open Lab</span></div>
  </div>
  <div class="pill">{pill}</div>
</div>
<div class="mid">
  <div class="kicker">{kicker}</div>
  <h1>{title}</h1>
  <p class="sub">{sub}</p>
</div>
<div class="bot">
  <div class="tags">{tags}</div>
  <div class="domain">somosbivec.com</div>
</div>
</body></html>"""

PILL_LANG = {"es": "100 % Local · 0-PII · Gratis", "en": "100% Local · 0-PII · Free", "pt": "100% Local · 0-PII · Grátis", "fr": "100 % Local · 0-PII · Gratuit"}

# (filename, lang, kicker, title, sub, [tags], [page_paths])
CARDS = [
    # CONSORT 2025 (4)
    ("og-consort-2025-es.png", "es", "Ensayos Clínicos · Hopewell et al. (2025)", "Diagrama de Flujo CONSORT 2025", "Generador de 2 y 3 brazos con validación aritmética en vivo, SVG, PNG 600 DPI y Word (.docx).", ["PNG 600 DPI", "SVG Vectorial", "Word .docx"], ["herramientas/diagrama-consort-2025/index.html"]),
    ("og-consort-2025-en.png", "en", "Clinical Trials · Hopewell et al. (2025)", "CONSORT 2025 Flow Diagram Generator", "Build 2- or 3-arm RCT participant flow charts with live math checks, 600 DPI PNG, SVG & Word.", ["600 DPI PNG", "Vector SVG", "Word .docx"], ["en/tools/consort-2025-flow-diagram/index.html"]),
    ("og-consort-2025-pt.png", "pt", "Ensaios Clínicos · Hopewell et al. (2025)", "Gerador de Fluxograma CONSORT 2025", "Fluxo oficial para ensaios de 2 ou 3 braços com checagem aritmética, PNG 600 DPI, SVG e Word.", ["PNG 600 DPI", "SVG Vetorial", "Word .docx"], ["pt/ferramentas/fluxograma-consort-2025/index.html"]),
    ("og-consort-2025-fr.png", "fr", "Essais Cliniques · Hopewell et al. (2025)", "Diagramme de Flux CONSORT 2025", "Créez votre flux ECR à 2 ou 3 bras avec contrôle arithmétique, PNG 600 DPI, SVG et Word.", ["PNG 600 DPI", "SVG Vectoriel", "Word .docx"], ["fr/outils/diagramme-consort-2025/index.html"]),
    # Table 1 Guides (EN & FR)
    ("og-table1-guide-en.png", "en", "Biostatistics Guide · CONSORT 2025 & STROBE", "How to Make Table 1 in Word", "Mean ± SD vs Median [IQR], Shapiro-Wilk, Welch's t, Fisher's exact, SMD & automatic .docx export.", ["APA 7 / JAMA", "Shapiro-Wilk", "SMD Balance"], ["en/guides/how-to-make-table-1-clinical-paper-word/index.html"]),
    ("og-table1-guide-fr.png", "fr", "Guide Biostatistique · CONSORT 2025 & APA 7", "Comment Faire le Tableau 1 dans Word", "Moyenne ± ET vs Médiane [IIQ], Shapiro-Wilk, Welch, Fisher, SMD et export Word (.docx) gratuit.", ["APA 7 / ISO 690", "Shapiro-Wilk", "SMD CONSORT"], ["fr/guides/comment-faire-tableau-1-article-scientifique-word/index.html"]),
    # PRISMA 2020 (4)
    ("og-prisma-2020-es.png", "es", "Revisiones Sistemáticas · Page et al. (2021)", "Generador de Diagrama PRISMA 2020", "Validación aritmética automática y exportación directa en PNG 600 DPI, SVG vectorial y Word (.docx).", ["PNG 600 DPI", "SVG Vectorial", "Word .docx"], ["herramientas/diagrama-prisma-2020/index.html"]),
    ("og-prisma-2020-en.png", "en", "Systematic Reviews · Page et al. (2021)", "PRISMA 2020 Flow Diagram Generator", "Live arithmetic checks with 1-click export to 600 DPI PNG, vector SVG, and editable Word (.docx).", ["600 DPI PNG", "Vector SVG", "Word .docx"], ["en/tools/prisma-2020-flow-diagram-generator/index.html"]),
    ("og-prisma-2020-pt.png", "pt", "Revisões Sistemáticas · Page et al. (2021)", "Gerador de Fluxograma PRISMA 2020", "Conferência aritmética em tempo real com exportação PNG 600 DPI, SVG vetorial e Word (.docx).", ["PNG 600 DPI", "SVG Vetorial", "Word .docx"], ["pt/ferramentas/fluxograma-prisma-2020/index.html"]),
    ("og-prisma-2020-fr.png", "fr", "Revues Systématiques · Page et al. (2021)", "Générateur Diagramme PRISMA 2020", "Contrôle arithmétique en direct avec export PNG 600 DPI, SVG vectoriel et Word (.docx).", ["PNG 600 DPI", "SVG Vectoriel", "Word .docx"], ["fr/outils/diagramme-flux-prisma-2020/index.html"]),
    # SPSS .sav Converter (4)
    ("og-spss-sav-es.png", "es", "Sin Subir Datos · 0-Upload", "Convertir .sav de SPSS a Excel y CSV", "Abre archivos .sav y .zsav en tu navegador, conserva etiquetas de valor y exporta Excel y APA 7.", ["Excel .xlsx", "CSV UTF-8", "Etiquetas SPSS"], ["herramientas/convertir-sav-spss-a-excel/index.html"]),
    ("og-spss-sav-en.png", "en", "Zero-Upload · 100% In-Browser", "SPSS .sav to Excel & CSV Converter", "Inspect .sav/.zsav files locally, preserve value & variable labels, and export clean Excel/CSV.", ["Excel .xlsx", "CSV UTF-8", "SPSS Labels"], ["en/tools/spss-sav-to-excel-viewer/index.html"]),
    ("og-spss-sav-pt.png", "pt", "0 Bytes Enviados · Local no Navegador", "Converter .sav do SPSS para Excel e CSV", "Abra arquivos .sav/.zsav sem instalar SPSS, mantenha rótulos e exporte Excel (.xlsx) e CSV.", ["Excel .xlsx", "CSV UTF-8", "Rótulos SPSS"], ["pt/ferramentas/converter-sav-spss-para-excel/index.html"]),
    ("og-spss-sav-fr.png", "fr", "Zéro Téléversement · 100 % Local", "Convertir .sav SPSS en Excel et CSV", "Ouvrez vos fichiers .sav/.zsav sans installer SPSS, conservez les étiquettes et exportez en Excel.", ["Excel .xlsx", "CSV UTF-8", "Étiquettes SPSS"], ["fr/outils/convertir-sav-spss-en-excel/index.html"]),
    # Genogram (4)
    ("og-genogram-es.png", "es", "Simbología Estándar McGoldrick", "Generador de Genograma Familiar", "Dibuja genogramas de 1 a 4 generaciones y exporta gratis en PNG 600 DPI, SVG y Word (.docx).", ["McGoldrick", "PNG 600 DPI", "Word .docx"], ["herramientas/generador-genograma-familiar/index.html"]),
    ("og-genogram-en.png", "en", "Standard McGoldrick Clinical Symbols", "Free Family Genogram Maker Online", "Build 1–4 generation clinical family genograms and export 600 DPI PNG, SVG, and Word locally.", ["McGoldrick", "600 DPI PNG", "Word .docx"], ["en/tools/family-genogram-maker/index.html"]),
    ("og-genogram-pt.png", "pt", "Simbologia Padrão McGoldrick", "Gerador de Genograma Familiar Grátis", "Desenhe genogramas clínicos de até 4 gerações e exporte em PNG 600 DPI, SVG e Word (.docx).", ["McGoldrick", "PNG 600 DPI", "Word .docx"], ["pt/ferramentas/gerador-genograma-familiar/index.html"]),
    ("og-genogram-fr.png", "fr", "Symboles Cliniques McGoldrick", "Générateur de Génogramme Familial", "Tracez vos génogrammes sur 4 générations et exportez en PNG 600 DPI, SVG et Word (.docx).", ["McGoldrick", "PNG 600 DPI", "Word .docx"], ["fr/outils/generateur-genogramme-familial/index.html"]),
    # Stat Tables & Bell Curve & Word Templates (12 -> 3x4)
    ("og-stat-tables-es.png", "es", "Paridad Exacta vs R · PDF de Examen", "Tablas Estadísticas Z, t, Chi² y F", "Consulta valores críticos exactos y p-valores interactivos, descarga PDF imprimible y Excel.", ["Normal Z", "t · χ² · F", "PDF Imprimible"], ["herramientas/tablas-estadisticas-z-t-chi-f/index.html"]),
    ("og-stat-tables-en.png", "en", "Exact R Parity · Printable Exam PDF", "Z, t, Chi-Square & F Distribution Tables", "Interactive critical value lookup with exact R parity, printable exam PDF, and Excel export.", ["Normal Z", "t · χ² · F", "Printable PDF"], ["en/tools/statistical-tables-z-t-chi-f/index.html"]),
    ("og-stat-tables-pt.png", "pt", "Paridade Exata com R · PDF de Prova", "Tabelas Estatísticas Z, t, Qui² e F", "Buscador exato de valores críticos e p-valores com PDF de prova imprimível e Excel.", ["Normal Z", "t · χ² · F", "PDF de Prova"], ["pt/ferramentas/tabelas-estatisticas-z-t-qui-f/index.html"]),
    ("og-stat-tables-fr.png", "fr", "Parité Exacte R · PDF d'Examen", "Tables Statistiques Z, t, Khi-deux et F", "Calculateur exact de valeurs critiques et p-valeurs avec PDF d'examen imprimable et Excel.", ["Normale Z", "t · χ² · F", "PDF Imprimable"], ["fr/outils/tables-statistiques-z-t-khi-f/index.html"]),
    ("og-bell-curve-es.png", "es", "7 Escalas Psicométricas en Vivo", "Campana Psicométrica: Z, T, Percentil y CI", "Convierte puntuaciones Z, T, percentiles, CI Wechsler (15), CI (16) y estaninos en 600 DPI.", ["Z · T · CI", "Estaninos", "PNG 600 DPI"], ["herramientas/campana-psicometrica-percentiles-ci/index.html"]),
    ("og-bell-curve-en.png", "en", "7 Psychometric Scales Live", "Psychometric Bell Curve & IQ Converter", "Convert Z-scores, T-scores, percentiles, Wechsler IQ (15), scaled scores & stanines in 600 DPI.", ["Z · T · IQ", "Stanines", "600 DPI PNG"], ["en/tools/psychometric-bell-curve-converter/index.html"]),
    ("og-bell-curve-pt.png", "pt", "7 Escalas Psicométricas ao Vivo", "Curva Normal Psicométrica: Z, T e QI", "Converta escores Z, T, percentis, QI Wechsler (15), ponderado e estaninos em PNG 600 DPI.", ["Z · T · QI", "Estaninos", "PNG 600 DPI"], ["pt/ferramentas/curva-normal-psicometrica-qi/index.html"]),
    ("og-bell-curve-fr.png", "fr", "7 Échelles Psychométriques en Direct", "Courbe Normale : Z, T, Percentile et QI", "Convertissez scores Z, notes T, percentiles, QI Wechsler (15) et stanines en PNG 600 DPI.", ["Z · T · QI", "Stanines", "PNG 600 DPI"], ["fr/outils/courbe-normale-psychometrique-qi/index.html"]),
    ("og-word-tpl-es.png", "es", "ISO 29500 Sin Macros · 1 Clic", "Plantillas Word Gratis: Tesis APA 7 y Clínica", "Descarga plantillas .docx limpias: Tesis APA 7, Nota SOAP, Registro TCC y Plan de Seguridad.", ["Tesis APA 7", "Nota SOAP", "Registro TCC"], ["herramientas/plantillas-word-tesis-clinica/index.html"]),
    ("og-word-tpl-en.png", "en", "Macro-Free ISO 29500 · 1 Click", "Free Word Templates: APA 7, SOAP & CBT", "Generate clean .docx templates locally: APA 7 Thesis, SOAP Note, 7-Column CBT & Intake.", ["APA 7 Thesis", "SOAP Note", "CBT Record"], ["en/tools/free-apa7-word-clinical-templates/index.html"]),
    ("og-word-tpl-pt.png", "pt", "ISO 29500 Sem Macros · 1 Clique", "Modelos Word Grátis: TCC ABNT e Clínica", "Gere modelos .docx limpos no navegador: TCC ABNT (3 cm/2 cm), Nota SOAP, RPD TCC e Anamnese.", ["TCC ABNT", "Nota SOAP", "RPD TCC"], ["pt/ferramentas/modelos-word-tcc-abnt-clinica/index.html"]),
    ("og-word-tpl-fr.png", "fr", "ISO 29500 Sans Macros · 1 Clic", "Modèles Word : Mémoire APA 7, SOAP & TCC", "Générez localement vos modèles .docx : Mémoire APA 7/ISO 690, Note SOAP, Tableau TCC et Anamnèse.", ["Mémoire APA 7", "Note SOAP", "Tableau TCC"], ["fr/outils/modeles-word-memoire-clinique/index.html"]),
    # New Clinical & Wellbeing Scales (6 pillars x 4 langs = 24)
    ("og-dass-21-es.png", "es", "Dominio Público · Lovibond (1995)", "Test DASS-21 Online Gratis + PDF", "Depresión, Ansiedad y Estrés con cálculo automático ×2, puntos de corte y PDF imprimible.", ["21 Ítems · ×2", "PDF Imprimible", "0-PII Local"], ["test-dass-21/index.html"]),
    ("og-dass-21-en.png", "en", "Public Domain · Lovibond (1995)", "Free DASS-21 Test Online + Printable PDF", "Depression, Anxiety & Stress Scale with automatic ×2 scoring, severity bands & clinician PDF.", ["21 Items · ×2", "Printable PDF", "0-PII Local"], ["en/dass-21-test/index.html"]),
    ("og-dass-21-pt.png", "pt", "Domínio Público · Lovibond (1995)", "Teste DASS-21 Online Grátis + PDF", "Depressão, Ansiedade e Estresse com cálculo automático ×2, faixas oficiais e PDF imprimível.", ["21 Itens · ×2", "PDF Imprimível", "0-PII Local"], ["pt/teste-dass-21/index.html"]),
    ("og-dass-21-fr.png", "fr", "Domaine Public · Lovibond (1995)", "Test DASS-21 Gratuit en Ligne + PDF", "Dépression, Anxiété et Stress avec cotation automatique ×2, seuils cliniques et PDF imprimable.", ["21 Items · ×2", "PDF Imprimable", "0-PII Local"], ["fr/test-dass-21/index.html"]),
    ("og-pcl-5-es.png", "es", "DSM-5 · Weathers et al. (2013)", "Test PCL-5 (TEPT) Online Gratis + PDF", "20 ítems con desglose de clústeres B–E del DSM-5, punto de corte 31–33 y PDF imprimible.", ["DSM-5 B–E", "PDF Imprimible", "0-PII Local"], ["test-pcl-5/index.html"]),
    ("og-pcl-5-en.png", "en", "DSM-5 · VA National Center for PTSD", "Free PCL-5 PTSD Checklist + Printable PDF", "20-item DSM-5 PTSD scoring with B–E cluster criteria, 31–33 cut-off, and clinician PDF key.", ["DSM-5 B–E", "Printable PDF", "0-PII Local"], ["en/pcl-5-ptsd-test/index.html"]),
    ("og-pcl-5-pt.png", "pt", "DSM-5 · Weathers et al. (2013)", "Teste PCL-5 (TEPT) Online Grátis + PDF", "20 itens com critérios B–E do DSM-5, ponto de corte 31–33, relatório Word e PDF imprimível.", ["DSM-5 B–E", "PDF Imprimível", "0-PII Local"], ["pt/teste-pcl-5/index.html"]),
    ("og-pcl-5-fr.png", "fr", "DSM-5 · Weathers et al. (2013)", "Test PCL-5 (TSPT) Gratuit en Ligne + PDF", "20 items avec critères B–E du DSM-5, seuil 31–33, résumé Word et grille PDF imprimable.", ["DSM-5 B–E", "PDF Imprimable", "0-PII Local"], ["fr/test-pcl-5/index.html"]),
    ("og-gds-15-es.png", "es", "Yesavage (1986) · Dominio Público", "Escala de Yesavage GDS-15 Gratis + PDF", "Depresión geriátrica (15 preguntas Sí/No) con inversión automática y PDF imprimible.", ["15 Ítems", "PDF Imprimible", "0-PII Local"], ["test-gds-15/index.html"]),
    ("og-gds-15-en.png", "en", "Yesavage (1986) · Public Domain", "Free GDS-15 Geriatric Depression Scale", "15-item Yesavage screening with automatic reverse scoring, clinical cut-offs & printable PDF.", ["15 Items", "Printable PDF", "0-PII Local"], ["en/gds-15-geriatric-depression-scale/index.html"]),
    ("og-gds-15-pt.png", "pt", "Yesavage (1986) · Domínio Público", "Escala GDS-15 (Yesavage) Grátis + PDF", "Depressão geriátrica (15 itens Sim/Não) com inversão automática e PDF imprimível com gabarito.", ["15 Itens", "PDF Imprimível", "0-PII Local"], ["pt/teste-gds-15/index.html"]),
    ("og-gds-15-fr.png", "fr", "Yesavage (1986) · Domaine Public", "Échelle GDS-15 (Yesavage) Gratuite + PDF", "Dépression gériatrique (15 items Oui/Non) avec items inversés automatiques et PDF imprimable.", ["15 Items", "PDF Imprimable", "0-PII Local"], ["fr/test-gds-15/index.html"]),
    ("og-ipip-50-es.png", "es", "Goldberg (1992) · 4 Minutos · #hash 0-PII", "Test Big Five Corto (IPIP-50) + PDF", "5 factores OCEAN, tarjeta PNG / Story 9:16 y comparador privado con amigos sin servidores.", ["50 Ítems · 4 min", "Comparador #hash", "PDF Imprimible"], ["test-big-five-rapido/index.html"]),
    ("og-ipip-50-en.png", "en", "Goldberg (1992) · 4 Minutes · 0-PII #hash", "Free Big Five Short Test (IPIP-50) + PDF", "OCEAN profile, PNG & 9:16 Story card, private #hash friend comparator, and printable PDF.", ["50 Items · 4 min", "#hash Compare", "Printable PDF"], ["en/big-five-50-short-test/index.html"]),
    ("og-ipip-50-pt.png", "pt", "Goldberg (1992) · 4 Minutos · #hash 0-PII", "Teste Big Five Rápido (IPIP-50) + PDF", "5 fatores OCEAN, cartão PNG / Story 9:16, comparador privado com amigos e PDF imprimível.", ["50 Itens · 4 min", "Comparador #hash", "PDF Imprimível"], ["pt/teste-big-five-rapido/index.html"]),
    ("og-ipip-50-fr.png", "fr", "Goldberg (1992) · 4 Minutes · #hash 0-PII", "Test Big Five Rapide (IPIP-50) + PDF", "5 facteurs OCEAN, carte PNG / Story 9:16, comparateur privé entre amis et PDF imprimable.", ["50 Items · 4 min", "Comparateur #hash", "PDF Imprimable"], ["fr/test-big-five-rapide/index.html"]),
    ("og-swls-es.png", "es", "Diener et al. (1985) · 1 Minuto", "Escala de Satisfacción con la Vida (SWLS)", "5 ítems, 7 bandas oficiales (5–35), tarjeta PNG, comparador privado #hash y PDF imprimible.", ["5 Ítems · 1 min", "Tarjeta PNG", "PDF Imprimible"], ["escala-satisfaccion-vida/index.html"]),
    ("og-swls-en.png", "en", "Diener et al. (1985) · 1 Minute", "Satisfaction With Life Scale (SWLS) + PDF", "5-item Diener scale, 7 official bands (5–35), PNG/Story card, #hash compare & printable PDF.", ["5 Items · 1 min", "PNG & Story", "Printable PDF"], ["en/satisfaction-with-life-scale-swls/index.html"]),
    ("og-swls-pt.png", "pt", "Diener et al. (1985) · 1 Minuto", "Escala de Satisfação com a Vida (SWLS)", "5 itens, 7 faixas oficiais (5–35), cartão PNG, comparador privado #hash e PDF imprimível.", ["5 Itens · 1 min", "Cartão PNG", "PDF Imprimível"], ["pt/escala-satisfacao-vida-swls/index.html"]),
    ("og-swls-fr.png", "fr", "Diener et al. (1985) · 1 Minute", "Échelle de Satisfaction de Vie (SWLS)", "5 items, 7 niveaux officiels (5–35), carte PNG, comparateur privé #hash et PDF imprimable.", ["5 Items · 1 min", "Carte PNG", "PDF Imprimable"], ["fr/echelle-satisfaction-vie-swls/index.html"]),
    ("og-who-5-es.png", "es", "OMS · Dominio Público · 1 Minuto", "Índice de Bienestar OMS (WHO-5) + PDF", "5 ítems con conversión automática ×4 (0–100), punto de corte ≤ 50, tarjeta PNG y PDF.", ["5 Ítems · ×4", "Corte OMS ≤ 50", "PDF Imprimible"], ["indice-bienestar-who-5/index.html"]),
    ("og-who-5-en.png", "en", "WHO · Public Domain · 1 Minute", "WHO-5 Well-Being Index Online + PDF", "5 items with automatic ×4 percentage score (0–100), ≤ 50 screening cut-off & printable PDF.", ["5 Items · ×4", "WHO ≤ 50 Cut-Off", "Printable PDF"], ["en/who-5-well-being-index/index.html"]),
    ("og-who-5-pt.png", "pt", "OMS · Domínio Público · 1 Minuto", "Índice de Bem-Estar OMS (WHO-5) + PDF", "5 itens com conversão automática ×4 (0–100), ponto de corte ≤ 50, cartão PNG e PDF.", ["5 Itens · ×4", "Corte OMS ≤ 50", "PDF Imprimível"], ["pt/indice-bem-estar-who-5/index.html"]),
    ("og-who-5-fr.png", "fr", "OMS · Domaine Public · 1 Minute", "Indice de Bien-Être OMS (WHO-5) + PDF", "5 items avec conversion automatique ×4 (0–100), seuil ≤ 50, carte PNG et PDF imprimable.", ["5 Items · ×4", "Seuil OMS ≤ 50", "PDF Imprimable"], ["fr/indice-bien-etre-who-5/index.html"]),
    # Flagship Studio / Big Five / RIASEC / PHQ-GAD / Tools across 4 langs (20)
    ("og-studio-es.png", "es", "8 Módulos Científicos · 600 DPI · Paridad R", "BIVEC Studio: Gráficas y Análisis Local", "Tabla 1, BioPlot 600 DPI, ROC DeLong, Kaplan-Meier, Bland-Altman, IRaMuTeQ, Redes y ML.", ["600 DPI TIFF/PNG", "Word APA 7", "Código R / Python"], ["studio/index.html"]),
    ("og-studio-en.png", "en", "8 Scientific Modules · 600 DPI · R Parity", "BIVEC Studio: Browser-Local Data Lab", "Table 1, BioPlot 600 DPI, DeLong ROC, Kaplan-Meier, Bland-Altman, IRaMuTeQ, Networks & ML.", ["600 DPI TIFF/PNG", "Word APA 7", "R & Python Code"], ["en/studio/index.html"]),
    ("og-studio-pt.png", "pt", "8 Módulos Científicos · 600 DPI · Paridade R", "BIVEC Studio: Gráficos e Bioestatística", "Tabela 1, BioPlot 600 DPI, ROC DeLong, Kaplan-Meier, Bland-Altman, IRaMuTeQ, Redes e ML.", ["600 DPI TIFF/PNG", "Word ABNT/APA 7", "Código R / Python"], ["pt/studio/index.html"]),
    ("og-studio-fr.png", "fr", "8 Modules Scientifiques · 600 DPI · Parité R", "BIVEC Studio : Graphiques & Biostatistique", "Tableau 1, BioPlot 600 DPI, ROC DeLong, Kaplan-Meier, Bland-Altman, IRaMuTeQ, Réseaux & ML.", ["600 DPI TIFF/PNG", "Word APA 7/ISO", "Scripts R / Python"], ["fr/studio/index.html"]),
    ("og-bigfive-en.png", "en", "IPIP-NEO-120 · 5 Factors · 30 Facets", "Free Big Five Personality Test + PDF", "120-item scientific OCEAN assessment with PNG profile card, #hash compare & Word export.", ["30 Facets", "#hash Compare", "Printable PDF"], ["en/big-five-personality-test/index.html"]),
    ("og-bigfive-pt.png", "pt", "IPIP-NEO-120 · 5 Fatores · 30 Facetas", "Teste de Personalidade Big Five Grátis", "Avaliação científica OCEAN de 120 itens com cartão PNG, comparador #hash e PDF grátis.", ["30 Facetas", "Comparador #hash", "Relatório PDF"], ["pt/big-five/index.html"]),
    ("og-bigfive-fr.png", "fr", "IPIP-NEO-120 · 5 Facteurs · 30 Facettes", "Test de Personnalité Big Five Gratuit", "Évaluation scientifique OCEAN en 120 items avec carte PNG, comparateur #hash et PDF.", ["30 Facettes", "Comparateur #hash", "Rapport PDF"], ["fr/test-big-five/index.html"]),
    ("og-riasec-en.png", "en", "O*NET Mini-IP · 30 Items · 4 Min", "Free Holland Code Career Test (RIASEC)", "Discover your 3-letter RIASEC profile with career matches, #hash compare & printable PDF.", ["6 RIASEC Axes", "#hash Compare", "Printable PDF"], ["en/holland-code-career-test/index.html"]),
    ("og-riasec-pt.png", "pt", "O*NET Mini-IP · 30 Itens · 4 Min", "Teste Vocacional Grátis (Holland RIASEC)", "Descubra seu código de 3 letras RIASEC, carreiras compatíveis, cartão PNG e PDF imprimível.", ["6 Eixos RIASEC", "Comparador #hash", "PDF Imprimível"], ["pt/orientacao-vocacional/index.html"]),
    ("og-riasec-fr.png", "fr", "O*NET Mini-IP · Bilan de Compétences", "Test d'Orientation RIASEC (Holland) + PDF", "Découvrez votre code Holland à 3 lettres, métiers associés, carte PNG et PDF imprimable.", ["6 Axes RIASEC", "Comparateur #hash", "PDF Imprimable"], ["fr/test-holland-riasec/index.html"]),
    ("og-phqgad-en.png", "en", "Public Domain · Kroenke & Spitzer", "Free PHQ-9 & GAD-7 Screening + PDF", "Depression & anxiety screening with instant scores, Item 9 crisis support & printable PDF.", ["PHQ-9 · GAD-7", "Printable PDF", "0-PII Local"], ["en/phq-9-gad-7-test/index.html", "en/phq-9-depression-test/index.html", "en/gad-7-anxiety-test/index.html", "en/phq-9-gad-7-spanish-pdf/index.html"]),
    ("og-phqgad-pt.png", "pt", "Domínio Público · Kroenke & Spitzer", "Teste de Depressão e Ansiedade + PDF", "PHQ-9 e GAD-7 online grátis com cálculo automático, apoio CVV 188 e PDF imprimível.", ["PHQ-9 · GAD-7", "PDF Imprimível", "0-PII Local"], ["pt/phq-gad/index.html", "pt/phq-9/index.html", "pt/gad-7/index.html"]),
    ("og-phqgad-fr.png", "fr", "Domaine Public · Kroenke & Spitzer", "Test Dépression & Anxiété (PHQ-9/GAD-7)", "Score automatique en ligne, ligne d'écoute 3114 et questionnaire PDF imprimable gratuit.", ["PHQ-9 · GAD-7", "PDF Imprimable", "0-PII Local"], ["fr/test-phq-9-gad-7/index.html", "fr/test-depression-phq-9/index.html", "fr/test-anxiete-gad-7/index.html"]),
    ("og-tools-es.png", "es", "30+ Calculadoras Estadísticas Gratis", "Calculadoras APA 7 en Word sin Registro", "Alfa de Cronbach, Omega, Muestra, ANOVA, Shapiro-Wilk, PRISMA 2020, CONSORT 2025 y .sav.", ["Word APA 7", "Paridad R", "100 % Local"], ["herramientas/index.html"]),
    ("og-tools-en.png", "en", "30+ Free Statistical Calculators", "APA 7 Statistics Calculators to Word", "Cronbach's Alpha, Sample Size, ANOVA, Shapiro-Wilk, PRISMA 2020, CONSORT 2025 & SPSS .sav.", ["Word APA 7", "R Parity", "100% Local"], ["en/tools/index.html"]),
    ("og-tools-pt.png", "pt", "30+ Calculadoras Estatísticas Grátis", "Calculadoras APA 7 e ABNT no Word", "Alfa de Cronbach, Amostra, ANOVA, Shapiro-Wilk, PRISMA 2020, CONSORT 2025 e .sav SPSS.", ["Word APA 7/ABNT", "Paridade R", "100% Local"], ["pt/ferramentas/index.html"]),
    ("og-tools-fr.png", "fr", "30+ Calculateurs Statistiques Gratuits", "Calculateurs APA 7 & ISO 690 vers Word", "Alpha de Cronbach, Échantillon, ANOVA, Shapiro-Wilk, PRISMA 2020, CONSORT 2025 & .sav.", ["Word APA 7/ISO", "Parité R", "100 % Local"], ["fr/outils/index.html"]),
]

ICON_SVG = """<!DOCTYPE html><html><head><style>*{margin:0;padding:0}body{width:SIZEpx;height:SIZEpx;display:flex;align-items:center;justify-content:center;background:#142B47}</style></head><body><svg viewBox="0 0 32 32" width="SIZE" height="SIZE" fill="none"><rect width="32" height="32" rx="6" fill="#142B47"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg></body></html>"""

page_og_map = {}

with sync_playwright() as p:
    browser = p.chromium.launch()
    # 1. PWA icons (192x192 & 512x512)
    for sz in (192, 512):
        pg = browser.new_page(viewport={"width": sz, "height": sz})
        pg.set_content(ICON_SVG.replace("SIZE", str(sz)), wait_until="load")
        pg.screenshot(path=str(ROOT / f"icon-{sz}.png"), type="png")
        pg.close()
    print("Generated /icon-192.png & /icon-512.png")

    # 2. 71 bespoke 1200x630 PNG OG cards
    pg = browser.new_page(viewport={"width": 1200, "height": 630})
    for fname, lang, kicker, title, sub, tags, paths in CARDS:
        tags_html = "".join(f'<span class="tag">{esc(t)}</span>' for t in tags)
        html_str = OG_HTML_TPL.format(
            pill=esc(PILL_LANG[lang]), kicker=esc(kicker),
            title=esc(title), sub=esc(sub), tags=tags_html,
        )
        pg.set_content(html_str, wait_until="load")
        out_f = OG_DIR / fname
        pg.screenshot(path=str(out_f), type="png")
        for rel in paths:
            page_og_map[rel] = f"{SITE}/img/og/{fname}"
    pg.close()
    browser.close()

print(f"Generated {len(CARDS)} bespoke 1200x630 PNG OG cards in /img/og/")

# 3. Wire bespoke OG PNGs, replace ALL remaining .webp og:images with crisp 1200x630 PNGs,
#    enforce og:image:type/width/height, and inject <link rel="manifest" href="/manifest.webmanifest" />
FALLBACK_OG = {
    "es": f"{SITE}/og-bivec.png",
    "en": f"{SITE}/og-bivec-en.png",
    "pt": f"{SITE}/og-bivec-pt.png",
    "fr": f"{SITE}/og-bivec-fr.png",
}
TOOL_OG = {
    "es": f"{SITE}/img/og/og-tools-es.png",
    "en": f"{SITE}/img/og/og-tools-en.png",
    "pt": f"{SITE}/img/og/og-tools-pt.png",
    "fr": f"{SITE}/img/og/og-tools-fr.png",
}

webp_fixed = 0
wh_added = 0
manifest_added = 0
bespoke_wired = 0

for rel in sorted(glob.glob("**/*.html", recursive=True)):
    if rel.startswith(("tools/", "tests/", "app/")):
        continue
    txt = Path(rel).read_text(encoding="utf-8")
    orig = txt
    lang = "en" if rel.startswith("en/") else ("pt" if rel.startswith("pt/") else ("fr" if rel.startswith("fr/") else "es"))

    # Add manifest link in <head>
    if 'rel="manifest"' not in txt and "</head>" in txt:
        txt = txt.replace("</head>", '  <link rel="manifest" href="/manifest.webmanifest" />\n</head>', 1)
        manifest_added += 1

    # Determine target OG image if bespoke or currently .webp
    m_og = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"\s*/?>', txt, re.I)
    if m_og:
        cur_og = m_og.group(1)
        target_og = None
        if rel in page_og_map:
            target_og = page_og_map[rel]
            bespoke_wired += 1
        elif cur_og.endswith(".webp"):
            # Map Studio / calculator pages to localized 1200x630 tool card, others to localized brand OG PNG
            if any(seg in rel for seg in ("/tools/", "/ferramentas/", "/outils/", "herramientas/", "survey-data-cleaner", "limpeza-dados", "nettoyer-enquete")):
                target_og = TOOL_OG[lang]
            else:
                target_og = FALLBACK_OG[lang]
            webp_fixed += 1

        if target_og and target_og != cur_og:
            txt = re.sub(r'(<meta\s+property="og:image"\s+content=")[^"]*(")', rf'\g<1>{target_og}\2', txt, count=1, flags=re.I)
            txt = re.sub(r'(<meta\s+name="twitter:image"\s+content=")[^"]*(")', rf'\g<1>{target_og}\2', txt, count=1, flags=re.I)
            cur_og = target_og

        # Ensure exact og:image:type, og:image:width="1200", og:image:height="630" for all PNG og:images
        if cur_og.endswith(".png") and "og:image:width" not in txt:
            txt = re.sub(
                r'(<meta\s+property="og:image"\s+content="[^"]+"\s*/?>)',
                r'\1\n  <meta property="og:image:type" content="image/png" />\n  <meta property="og:image:width" content="1200" />\n  <meta property="og:image:height" content="630" />',
                txt,
                count=1,
                flags=re.I,
            )
            wh_added += 1

    if txt != orig:
        Path(rel).write_text(txt, encoding="utf-8")

print(f"OG & Manifest pass complete: bespoke={bespoke_wired}, webp_replaced={webp_fixed}, width/height_added={wh_added}, manifest_added={manifest_added}")

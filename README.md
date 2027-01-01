# BIVEC Open Lab: Portal de Psicometría Abierta en Español (`somosbivec.com`)

*Infraestructura abierta de evaluación psicológica en 4 idiomas (ES, PT-BR, EN, FR), baremos hispanohablantes auditados (N = 275.908+), manuales técnicos citables con DOI, 42 herramientas estadísticas APA 7, diagramas y BIVEC Studio para tesis, BIVEC Studio (8 módulos), API/MCP determinista y verificación criptográfica con arquitectura 0 PII.*

[![Portal Oficial](https://img.shields.io/badge/Portal-somosbivec.com-0F766E?style=flat-square)](https://somosbivec.com/)
[![DOI BF-ES](https://img.shields.io/badge/DOI_BF--ES-10.5281%2Fzenodo.25072172-1e3a8a?style=flat-square)](https://doi.org/10.5281/zenodo.25072172)
[![DOI PHQ/GAD](https://img.shields.io/badge/DOI_PHQ%2FGAD-10.6084%2Fm9.figshare.35444722-1e3a8a?style=flat-square)](https://doi.org/10.6084/m9.figshare.35444722)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0001--3526--946X-475569?style=flat-square)](https://orcid.org/0009-0001-3526-946X)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-bivec--open--lab-FFD21E?style=flat-square&logoColor=black)](https://huggingface.co/bivec-open-lab)

| Qué necesitas hacer ahora | Recurso Oficial | Contenido |
| :--- | :--- | :--- |
| **Aplicar tests psicométricos gratis** | [**Big Five (BF-ES)**](https://somosbivec.com/test-big-five-es/) · [**PHQ-9 / GAD-7**](https://somosbivec.com/test-phq-gad-es/) · [**Holland Vocacional**](https://somosbivec.com/test-orientacion-vocacional/) · [**Burnout CBI-19**](https://somosbivec.com/test-burnout-cbi/) · [**Autoestima Rosenberg**](https://somosbivec.com/escala-rosenberg/) | 11 escalas universales (ES/PT-BR/EN/FR) + 6 suites normativas laborales (MX NOM-035, EC MDT-58, CO Res. 2764, PE SUNAFIL, CL CEAL-SM y ES F-PSICO 4.1). |
| **Analizar datos en BIVEC Studio (8 módulos)** | [**BIVEC Studio (`somosbivec.com/studio/`)**](https://somosbivec.com/studio/) · [**Tabla 1 APA 7**](https://somosbivec.com/herramientas/tabla-1-clinica/) · [**IRaMuTeQ Web**](https://somosbivec.com/herramientas/iramuteq-web-reinert/) · [**Psicometría de Redes**](https://somosbivec.com/herramientas/psicometria-redes/) | Tabla 1 Word APA 7, BioPlot 600 DPI, Curva ROC DeLong, Kaplan-Meier, Bland-Altman, IRaMuTeQ Reinert, redes EBICglasso y ML 100 % en navegador (0 bytes subidos). |
| **Usar las 42 herramientas estadísticas APA 7, diagramas y BIVEC Studio** | [**Suite Estadística para Tesis (`somosbivec.com/herramientas/`)**](https://somosbivec.com/herramientas/) | Limpiador de Google Forms a Excel/SPSS, V de Aiken, Lawshe, Alfa/Omega, RCI/MCID, tamaño muestral, potencia y pruebas paramétricas/no paramétricas. |
| **Portales en 4 idiomas (EN · PT-BR · FR)** | [**English (`/en/`)**](https://somosbivec.com/en/) ([Studio EN](https://somosbivec.com/en/studio/) · [Spanish PHQ-9/GAD-7 PDF](https://somosbivec.com/en/phq-9-gad-7-spanish-pdf/)) · [**Português (`/pt/`)**](https://somosbivec.com/pt/) ([Studio PT](https://somosbivec.com/pt/studio/)) · [**Français (`/fr/`)**](https://somosbivec.com/fr/) ([Studio FR](https://somosbivec.com/fr/studio/)) | Tests libres, calculadoras APA 7 / ABNT / ISO 690, BIVEC Studio, datasets abiertos ([`/en/datasets/`](https://somosbivec.com/en/datasets/)) y cuadernillo clínico en español para clínicas bilingües. |
| **Descargar manuales, Excel y SPSS** | [**Big Five**](https://somosbivec.com/big-five/) · [**PHQ/GAD**](https://somosbivec.com/phq-gad/) · [**Vocacional**](https://somosbivec.com/orientacion-vocacional/) · [**Burnout CBI-19**](https://somosbivec.com/burnout-laboral/) | Manuales PDF citables con DOI, cuadernillos A4, Excel automatizado sin macros y sintaxis SPSS/R/Python. |
| **Conectar IA sin alucinaciones** | [**API / MCP Oficial (`api.somosbivec.com`)**](https://github.com/bivecglobal/bivec-psychometrics) · [**`llms.txt`**](./llms.txt) | Motor determinista en Python, Servidor MCP (15 herramientas remotas / 14 locales, 6 recursos, 3 prompts) y datasets Croissant 1.0 en Hugging Face. |
| **Verificar integridad de resultados** | [**Registro Criptográfico `/v/` (`ES256` + `OpenTimestamps`)**](https://somosbivec.com/v/) | Verificación offline de integridad de archivos y constancias de recolección sin revelar identidad. |

**Dirección científica:** Jaime Alexander Imbaquingo Castro (Especialización en FLACSO Ecuador, en curso · Mgtr. UNEMI · UTN · ORCID `0009-0001-3526-946X`) · **BIVEC Open Lab** (Ecuador, 2027)

---

## Los 3 pilares permanentes de BIVEC Open Lab

1. **Instrumentos psicométricos y laborales abiertos (`/evaluacion/`):** 11 escalas universales de uso libre (Big Five BF-ES, PHQ-9/GAD-7, Holland O*NET Mini-IP, Burnout CBI-19 y Autoestima Rosenberg RSES-10) más 6 suites normativas laborales (MX, EC, CO, PE, CL, ES), con controles de calidad automáticos y minimización de identificadores directos.
2. **Datos, manuales y observatorio (`/en/datasets/`):** 4 manuales técnicos con DOI DataCite (Zenodo/CERN y Figshare, indexados en OpenAlex), baremos estratificados abiertos en [Hugging Face (`open-norms-es`)](https://huggingface.co/datasets/bivec-open-lab/open-norms-es) y benchmark de seguridad clínica IA en español ([`bivec-clinical-safety-eval-es`](https://huggingface.co/datasets/bivec-open-lab/bivec-clinical-safety-eval-es)).
3. **Herramientas y estándares (`/herramientas/`, `/v/`, `/colaborar/`):** 24 calculadoras psicométricas APA 7 con tablas listas en Word, BIVEC Studio (8 módulos locales a 0 bytes subidos), verificación criptográfica `ES256` con anclaje público `OpenTimestamps` y consorcio abierto de muestras anonimizadas.

---

## Catálogo oficial de instrumentos y repositorios

| Instrumento / Módulo | Muestra y alcance | DOI / Licencia | Repositorio de código y materiales |
| :--- | :--- | :--- | :--- |
| **Test Big Five (BF-ES · IPIP-NEO-120)** | 120 ítems, 30 facetas, N = 2.518 (15 países) | [`10.5281/zenodo.25072172`](https://doi.org/10.5281/zenodo.25072172) · CC BY-SA 4.0 / CC0 | [bivecglobal/test-big-five-es](https://github.com/bivecglobal/test-big-five-es) |
| **PHQ-9, PHQ-8, GAD-7 y PHQ-ADS (`BIVEC-MT-02`)** | Adultos $\ge 18$, N = 275.908 (4 países + contraste) | [`10.6084/m9.figshare.35444722`](https://doi.org/10.6084/m9.figshare.35444722) · CC BY 4.0 / MIT | [bivecglobal/bivec-phq-ads-es](https://github.com/bivecglobal/bivec-phq-ads-es) |
| **Orientación Vocacional Holland (O\*NET Mini-IP + Big Five)** | 30 ítems RIASEC, 24 familias CINE-F, 22 países | [`10.6084/m9.figshare.35481298`](https://doi.org/10.6084/m9.figshare.35481298) · O\*NET / CC BY 4.0 | [bivecglobal/bivec-vocacional-riasec-es](https://github.com/bivecglobal/bivec-vocacional-riasec-es) |
| **Burnout Laboral CBI-19 + Meta-Análisis REGEMA (`BIVEC-MT-04`)** | 19 ítems (PB, WB, CB), 22 informes / 21 cohortes | [`10.6084/m9.figshare.35481310`](https://doi.org/10.6084/m9.figshare.35481310) · CC BY 4.0 / NFA | [somosbivec.com/burnout-laboral/](https://somosbivec.com/burnout-laboral/) |
| **Autoestima Rosenberg (RSES-10) + 6 Suites SST (MX/EC/CO/PE/CL/ES)** | Escala local 10 ítems + apoyo técnico NOM-035, MDT-58, Res. 2764, SUNAFIL, CEAL-SM y F-PSICO 4.1 | Uso libre / Normativa oficial | [somosbivec.com/evaluacion/](https://somosbivec.com/evaluacion/) |
| **Motor Python y Servidor MCP (`bivec-psychometrics`)** | 15 herramientas MCP remotas / 14 locales, 6 recursos, 3 prompts, 0 dependencias | MIT License | [bivecglobal/bivec-psychometrics](https://github.com/bivecglobal/bivec-psychometrics) |

---

## Privacidad (0 PII) y transparencia metodológica

* **Arquitectura de minimización de datos:** los aplicadores web abiertos nunca solicitan nombre, cédula, correo ni dirección IP en los protocolos de investigación. Las estadísticas agregadas y sesiones anónimas se rigen por el [Pacto de Permanencia](https://somosbivec.com/permanencia/).
* **Verificación honesta (`/v/`):** la firma `ES256` y el anclaje `OpenTimestamps` prueban la integridad exacta del registro y su existencia previa a una fecha auditable de forma independiente; no sustituyen verificación de identidad del evaluado ni constituyen diagnóstico médico o certificación legal `eIDAS`.

---

## Cómo citar la plataforma (APA 7 y BibTeX)

> Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional en español* (Versión 1.9.0) [Software]. BIVEC Open Lab. https://somosbivec.com/

```bibtex
@software{imbaquingo_castro_2026_bivec_portal,
  author    = {Imbaquingo Castro, Jaime Alexander},
  title     = {BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional en español},
  year      = {2026},
  version   = {1.9.0},
  publisher = {BIVEC Open Lab},
  url       = {https://somosbivec.com/}
}
```

Para citar un instrumento específico en tesis o artículos científicos, utilice el DOI de su Manual Técnico correspondiente (ver [`CITATION.cff`](./CITATION.cff)).


### Manuales Técnicos Oficiales con DOI (Cita doble APA 7)
- **BIVEC-MT-01 · Big Five (BF-ES / IPIP-NEO-120, N = 2.518):** `https://doi.org/10.5281/zenodo.25072172`
- **BIVEC-MT-02 · Depresión y Ansiedad (PHQ-9, PHQ-8, GAD-7, PHQ-ADS, N = 275.908):** `https://doi.org/10.6084/m9.figshare.35444722`
- **BIVEC-MT-03 · Orientación Vocacional de Holland (O*NET Mini-IP 30 ítems + Big Five):** `https://doi.org/10.6084/m9.figshare.35481298`
- **BIVEC-MT-04 · Burnout Laboral (CBI-19) + Meta-Análisis REGEMA v1.5 (21 cohortes):** `https://doi.org/10.6084/m9.figshare.35481310`

- **Evergreen Browser-Local Utilities & Public-Domain Scales (4 languages, 36 pages, 0-PII)**: [SPSS `.sav` → Excel](https://somosbivec.com/herramientas/convertir-sav-spss-a-excel/) ([EN](https://somosbivec.com/en/tools/spss-sav-to-excel-viewer/) · [PT](https://somosbivec.com/pt/ferramentas/converter-sav-spss-para-excel/) · [FR](https://somosbivec.com/fr/outils/convertir-sav-spss-en-excel/)) · [PRISMA 2020](https://somosbivec.com/herramientas/diagrama-prisma-2020/) · [Z/t/χ²/F Tables](https://somosbivec.com/herramientas/tablas-estadisticas-z-t-chi-f/) · [Bell Curve](https://somosbivec.com/herramientas/campana-psicometrica-percentiles-ci/) · [DASS-21 (PDF-only)](https://somosbivec.com/test-dass-21/) · [PCL-5](https://somosbivec.com/test-pcl-5/) · [GDS-15](https://somosbivec.com/test-gds-15/) · [Genogram](https://somosbivec.com/herramientas/generador-genograma-familiar/) · [APA 7 / ABNT / Clinical Word `.docx` Templates](https://somosbivec.com/herramientas/plantillas-word-tesis-clinica/).

### Hugging Face Open Data & Interactive Spaces (`bivec-open-lab`)
- **Official Collection (6 Datasets + 2 Static Spaces):** https://huggingface.co/collections/bivec-open-lab/bivec-open-lab-open-psychometrics-and-clinical-safety
- **Interactive 4-Language Hub Space:** https://huggingface.co/spaces/bivec-open-lab/open-psychometrics-hub
- **Spanish PHQ-9/GAD-7 Live Demo Space:** https://huggingface.co/spaces/bivec-open-lab/psychometrics-es
- **Open Hispanic Psychometric Norms (N=275,908 + REGEMA):** https://huggingface.co/datasets/bivec-open-lab/open-norms-es
- **22-Country Mental Health Crisis Helplines (CSV + JSON):** https://huggingface.co/datasets/bivec-open-lab/crisis-helplines-22-countries
- **504-Row Hispanic Career Crosswalk (RIASEC × O*NET × ISCO-08 × CINE-F):** https://huggingface.co/datasets/bivec-open-lab/hispanic-career-crosswalk-riasec
- **4-Language Open Psychometric Scales & LOINC/FHIR Catalog:** https://huggingface.co/datasets/bivec-open-lab/open-psychometric-scales-4lang
- **Spanish Clinical Safety & Crisis Routing Eval:** https://huggingface.co/datasets/bivec-open-lab/bivec-clinical-safety-eval-es
- **BIVEC-PSY LATAM Psychometric & Regulatory Eval:** https://huggingface.co/datasets/bivec-open-lab/bivec-psy-latam-eval-es
- **Carreras en Ecuador (Orientación Vocacional):** https://somosbivec.com/orientacion-vocacional/ecuador/

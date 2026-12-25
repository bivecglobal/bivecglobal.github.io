# BIVEC Open Lab: Portal de Psicometría Abierta en Español (`somosbivec.com`)

*Infraestructura abierta de evaluación psicológica, baremos hispanohablantes auditados (N = 275.908+), manuales técnicos citables con DOI, 25 calculadoras APA 7 para tesis, API/MCP determinista y verificación criptográfica con arquitectura 0 PII.*

[![Portal Oficial](https://img.shields.io/badge/Portal-somosbivec.com-0F766E?style=flat-square)](https://somosbivec.com/)
[![DOI BF-ES](https://img.shields.io/badge/DOI_BF--ES-10.5281%2Fzenodo.25072172-1e3a8a?style=flat-square)](https://doi.org/10.5281/zenodo.25072172)
[![DOI PHQ/GAD](https://img.shields.io/badge/DOI_PHQ%2FGAD-10.6084%2Fm9.figshare.35444722-1e3a8a?style=flat-square)](https://doi.org/10.6084/m9.figshare.35444722)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0001--3526--946X-475569?style=flat-square)](https://orcid.org/0009-0001-3526-946X)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-bivec--open--lab-FFD21E?style=flat-square&logoColor=black)](https://huggingface.co/bivec-open-lab)

| Qué necesitas hacer ahora | Recurso Oficial | Contenido |
| :--- | :--- | :--- |
| **Aplicar tests psicométricos gratis** | [**Big Five (BF-ES)**](https://somosbivec.com/test-big-five-es/) · [**PHQ-9 / GAD-7**](https://somosbivec.com/test-phq-gad-es/) · [**Holland Vocacional**](https://somosbivec.com/test-orientacion-vocacional/) | Aplicación online en celular y PC sin registro, informe imprimible y calificación grupal CSV. |
| **Usar las 25 calculadoras APA 7** | [**Suite Estadística para Tesis (`somosbivec.com/herramientas/`)**](https://somosbivec.com/herramientas/) | V de Aiken, Alfa de Cronbach y Omega de McDonald, RCI/MCID, tamaño muestral, potencia y pruebas no paramétricas. |
| **Descargar manuales, Excel y SPSS** | [**Guía Big Five**](https://somosbivec.com/big-five/) · [**Guía PHQ/GAD**](https://somosbivec.com/phq-gad/) · [**Guía Vocacional**](https://somosbivec.com/orientacion-vocacional/) | Manuales PDF citables con DOI, cuadernillos A4, Excel automatizado sin macros y sintaxis SPSS/R/Python. |
| **Conectar IA sin alucinaciones** | [**API / MCP Oficial (`api.somosbivec.com`)**](https://github.com/bivecglobal/bivec-psychometrics) · [**`llms.txt`**](./llms.txt) | Motor determinista en Python, Servidor MCP y datasets abiertos en Hugging Face. |
| **Verificar integridad de resultados** | [**Registro Criptográfico `/v/` (`ES256` + `OpenTimestamps`)**](https://somosbivec.com/v/) | Verificación offline de integridad de archivos y constancias de recolección sin revelar identidad. |

**Dirección científica:** Jaime Alexander Imbaquingo Castro (ORCID `0009-0001-3526-946X`) · **BIVEC Open Lab** (Ecuador, 2026)

---

## Los 3 pilares permanentes de BIVEC Open Lab

1. **Instrumentos psicométricos abiertos (`/test-big-five-es/`, `/test-phq-gad-es/`, `/test-orientacion-vocacional/`):** escalas estandarizadas de dominio público o uso libre, adaptadas al español para 22 países, con controles de calidad automáticos, escolaridad censal ISCED de 4 niveles y captura anónima de paradatos temporales (0 PII).
2. **Datos, manuales y observatorio (`/big-five/`, `/phq-gad/`, `/orientacion-vocacional/`):** manuales técnicos con DOI DataCite (Zenodo/CERN y Figshare, indexados en OpenAlex), baremos estratificados abiertos en [Hugging Face (`open-norms-es`)](https://huggingface.co/datasets/bivec-open-lab/open-norms-es) y benchmark de seguridad clínica IA en español ([`bivec-clinical-safety-eval-es`](https://huggingface.co/datasets/bivec-open-lab/bivec-clinical-safety-eval-es)).
3. **Herramientas y estándares (`/herramientas/`, `/v/`, `/colaborar/`):** 25 calculadoras psicométricas con tablas listas en APA 7, verificación criptográfica `ES256` con anclaje público `OpenTimestamps` y consorcio abierto de muestras anonimizadas.

---

## Catálogo oficial de instrumentos y repositorios

| Instrumento / Módulo | Muestra y alcance | DOI / Licencia | Repositorio de código y materiales |
| :--- | :--- | :--- | :--- |
| **Test Big Five (BF-ES · IPIP-NEO-120)** | 120 ítems, 30 facetas, N = 2.518 (15 países) | [`10.5281/zenodo.25072172`](https://doi.org/10.5281/zenodo.25072172) · CC BY-SA 4.0 / CC0 | [bivecglobal/test-big-five-es](https://github.com/bivecglobal/test-big-five-es) |
| **PHQ-9, PHQ-8, GAD-7 y PHQ-ADS (`BIVEC-MT-02`)** | Adultos $\ge 18$, N = 275.908 (4 países + contraste) | [`10.6084/m9.figshare.35444722`](https://doi.org/10.6084/m9.figshare.35444722) · CC BY 4.0 / MIT | [bivecglobal/bivec-phq-ads-es](https://github.com/bivecglobal/bivec-phq-ads-es) |
| **Orientación Vocacional Holland (O\*NET Mini-IP + Big Five)** | 30 ítems RIASEC, 24 familias CINE-F, 22 países | O\*NET Developer License / CC BY 4.0 | [bivecglobal/bivec-vocacional-riasec-es](https://github.com/bivecglobal/bivec-vocacional-riasec-es) |
| **Motor Python y Servidor MCP (`bivec-psychometrics`)** | 7 herramientas MCP, 4 recursos, 0 dependencias | MIT License | [bivecglobal/bivec-psychometrics](https://github.com/bivecglobal/bivec-psychometrics) |

---

## Privacidad (0 PII) y transparencia metodológica

* **Arquitectura 0 PII:** los aplicadores web abiertos nunca solicitan nombre, cédula, correo ni dirección IP en los protocolos de investigación. Las estadísticas agregadas y sesiones anónimas se rigen por el [Pacto de Permanencia](https://somosbivec.com/permanencia/).
* **Verificación honesta (`/v/`):** la firma `ES256` y el anclaje `OpenTimestamps` prueban la integridad exacta del registro y su existencia previa a una fecha auditable de forma independiente; no sustituyen verificación de identidad del evaluado ni constituyen diagnóstico médico o certificación legal `eIDAS`.

---

## Cómo citar la plataforma (APA 7 y BibTeX)

> Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional en español* (Versión 1.7.0) [Software]. BIVEC Open Lab. https://somosbivec.com/

```bibtex
@software{imbaquingo_castro_2026_bivec_portal,
  author    = {Imbaquingo Castro, Jaime Alexander},
  title     = {BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional en español},
  year      = {2026},
  version   = {1.7.0},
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

# BIVEC Open Lab — Agent Playbook (`somosbivec.com`)

Static, 100% browser-local (**0-PII**), zero-server-cost open-science platform for psychometrics, clinical screening, biostatistics (APA 7 / ABNT / ISO 690), and LATAM workplace risk — deployed automatically from `main` to **Cloudflare Pages** (`somosbivec`).

## 1. Non-Negotiable Guardrails
- **0-PII Local-First:** All scoring, `.sav`/`.xlsx`/`.csv` parsing, Word/PDF/TIFF generation, ML, and networks MUST run strictly in the browser. Never upload user responses or PII to external servers.
- **Clinical Sharing Firewall:** `BivecProfileCompare` (`#cmp=` & 9:16 Story PNG) allowlists **only** non-clinical instruments (`bf120`, `ipip50`, `riasec`, `swls`, `who5`). Never enable profile sharing on PHQ-9, GAD-7, DASS-21, PCL-5, GDS-15, CBI-19, NOM-035, or MDT-58.
- **Copyright & Scientific Integrity:** Only public-domain or open-license instruments (never copyrighted scales like ISI, PSS-10, ASRS, BDI-II, BAI, MMSE, MoCA, MBI). Never claim FLACSO endorsement, calibration, or link the Discord study (`verify_i18n_guardrail.js` requires FLACSO strictly as the author's ongoing specialization bio on `nosotros/`, `about/`, `sobre/`, `a-propos/`). Preserve `"BIVEC Open Lab"` as Schema root name.
- **No Public Pages Under `/tests/`:** `_headers` marks `/tests/*` as `noindex, nofollow`. Never add `/fr/*` rules to `_redirects` (guarded by `verify_tres_idiomas_v377.js`).
- **Cloudflare Limits:** Pages max file = `25 MiB`; `_headers` max = `100` rules (keep `'wasm-unsafe-eval'` in `script-src` and `huggingface.co`/`*.hf.co` in `connect-src`); Workers Free = `100k req/day`, `10 ms CPU`. Keep heavy math client-side.

## 2. Fast & Accurate 4-Language Propagation (`ES · EN · PT-BR · FR`)
Only 4 languages are active (`de/` is retired and 301-redirected to `/en/`). **URL always wins (`BivecI18n.getLang()`)** — auto-redirecting by `navigator.language` or `localStorage` is strictly forbidden.
1. **Change shared logic once:** Put formulas, UI components, exporters, and evergreen tools in `shared/` or `shared/evergreen/` with a 4-language dictionary (`es`, `en`, `pt`, `fr`) so one edit updates all 4 languages simultaneously.
2. **Propagate HTML edits via the route map:** Use `tools/espejo/rutas.json` to locate the 4 sibling pages. Adapt culturally (never literal machine translation): **PT-BR** (`TCC`, `ABNT`, `triagem`, never PT-PT `rastreio`), **FR** (`mémoire`, `en ligne`, `bilan de compétences`), **EN** (`APA 7`, US/international clinical terms). Country-specific guides (e.g., Ecuador SBU / SUT, NOM-035) stay ES-only.
3. **Generators vs. manual edits:**
   - Pages flagged `"espejo": 1` can be rebuilt from ES via `sh tools/espejo/todo.sh`, **but always preserve localized `data-keywords` in EN/PT/FR hubs and native `<title>`/`<meta description>`**.
   - Never run `tools/menus.py` on `en/`, `pt/`, or `fr/`.
   - Reusable asset builders: `tools/generate_48_pdfs.py` (tagged A4 PDFs), `tools/generate_og_and_pwa.py` (PNG OG cards + PWA icons), `tools/marca.py`, `tools/serie.py`.
4. **Sync inventory & cache-busters:** Whenever adding/removing a public page or PDF, update `sitemap.xml`, `sitemap-{es,en,pt,fr}.xml` (or `sitemap-docs.xml`), `catalog-source.json`, `shared/bivec-cmdk.js`, and `llms*.txt`. Every shared CSS/JS asset MUST have a **single unique `?v=` across all HTML/JS files** (including `sw.js`). Note: `verify_v296_fluid.js` validates the `?v=` version format — update it if changing the date prefix.

## 3. SEO, UX & Visual Hygiene
- Every sitemap page: `<title>` <= 60 chars, `<meta name="description">` <= 160 chars, PNG `og:image` in `/img/og/` (never `.webp`), `BreadcrumbList` JSON-LD, `<link rel="manifest" href="/manifest.webmanifest">`.
- Every tool under `herramientas/*`, `en/tools/*`, `pt/ferramentas/*`, `fr/outils/*` needs `bivec-workbench.css`, `data-bvc-workbench="1"`, `bivec-final.js`, localized `bivec-accion.js`, and a `/studio/` link in `<main>`.
- Vanilla HTML5/CSS3/ES2020 (no build step). Never use raw OS emojis in UI chrome. Design in light mode first (`shared/bivec-theme.js` derives dark mode; check `.bev-*` overrides in `shared/evergreen/bivec-evergreen.css`). Log major releases in `impacto/index.html`.

- **No hand-typed years:** the footer year is automatic (`bivec-chrome.js`); generated reports use `new Date().getFullYear()`. Keep a fixed year only for norms, studies, citations, and real dates (`Revisado el…` must be a true review date). Official values to review by hand: Ecuador SBU (January), Mexico UMA (February), Ecuador university calendar (`orientacion-vocacional/ecuador/`), `.well-known/security.txt` (`Expires`).

## 4. Core Engines Map
- `shared/studio/`: `bivec-studio-io.js` (`.xlsx`/`.sav`/`.csv`), `bivec-studio-stats.js` (Table 1, BioPlot, ROC/DeLong, KM, Bland-Altman), `bivec-studio-reinert.js` (IRaMuTeQ), `bivec-studio-ml.js` (AutoML/DNN), `bivec-studio-net.js` (EBICglasso), `bivec-studio-export.js` (600 DPI TIFF/PNG/SVG/Word/ZIP).
- `shared/evergreen/`: `bivec-ooxml-kit.js`, `bivec-sav-viewer.js`, `bivec-prisma-2020.js`, `bivec-consort-2025.js`, `bivec-stat-tables.js`, `bivec-bell-curve.js`, `bivec-clinical-scales.js`, `bivec-wellbeing-scales.js`, `bivec-genogram.js`, `bivec-word-templates.js`.

## 5. Mandatory Verification Gate (Run Before Every Push)
```bash
# Fast core guardrails (i18n R1–R10, v472, v473, evergreen)
node tests/verify_i18n_guardrail.js
node tests/verify_v472_blindaje.js
node tests/verify_v473_10x.js
node tests/verify_evergreen_v467.js

# Full 50-suite pre-push gate (must be 100% green)
for t in tests/verify_*.js; do node "$t" || exit 1; done
```

## Maquetación de páginas nuevas (obligatorio)
- `<body>` lleva `data-serie` ("tests", "datos", "riesgo" o "proyecto") y `<main>` lleva `data-medida="amplia"`. Sin eso la página pierde la franja, los márgenes y la ilustración.
- Nada de título dentro de una caja, antetítulo, ni "0-PII" o siglas entre paréntesis en el h1.
- Un solo azul de marca (`#142B47`), sin degradados en las cajas. Pestañas en una fila que se desliza en celular.
- Después de cambiar `shared/bivec-sistema.css`, subir su `?v=` en todo el sitio.
- Herramientas: título corto, una frase que diga para qué sirve, aviso de que se ve un ejemplo, botón principal para los datos propios y lo técnico dentro de "Opciones avanzadas". Sin inglés mezclado.
- NR-1 (Brasil): la suspensión del STF (ADPF 1.316) va hasta marzo de 2027. Revisar la decisión vigente después del 22/03/2027. No poner cifras, notas técnicas ni multas sin la fuente oficial abierta. La alerta crítica por Q21/Q5 es regla de BIVEC, no del HSE.

## Títulos sin año
- Ni 2026, ni 2027, ni ningún año en `<title>`, descripción, título social, h1–h3 o preguntas. La prueba `tests/verify_titulos_sin_ano_v495.js` lo impide.
- Excepciones: el número oficial de una norma (MSP 00004-2026, MDT-2025-102), el nombre de un estándar (CONSORT 2025) y las citas.
- En el texto sí va el año cuando es la fecha de un dato (salario básico, UMA, plazos).

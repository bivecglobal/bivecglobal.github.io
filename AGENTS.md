# BIVEC Open Lab / BIVEC Studio — Agent & OpenCode Playbook

This repository hosts **https://somosbivec.com/**, a 100% browser-local, zero-upload scientific statistics, psychometrics, text-mining (IRaMuTeQ Reinert), and Machine Learning / Deep Neural Network platform deployed automatically from `main` to **Cloudflare Pages** (`somosbivec`).

## Golden Architectural Rules
1. **100% Client-Side Privacy (Zero PII Upload):** Every analysis (Table 1, BioPlot, ROC, Kaplan-Meier, Bland-Altman, IRaMuTeQ, Survey Cleaner, AutoML, Deep Neural Nets, and optional Transformers.js ONNX/WebGPU) MUST run strictly inside the user's browser. Never send raw user rows or PII to external servers.
2. **MIT Open-Source Vanilla Stack (Zero Build Traps):** Pure HTML5, CSS3, and modular ES2020 JavaScript under `shared/`. No fragile bundler required — every script works directly in browsers AND in Node.js for CLI testing (`node --check`, `node tests/...`).
3. **Cloudflare Free-Tier Guardrails:**
   - Cloudflare Pages max single file size = **25 MiB** (never commit large ML weights into git; Level 3 ONNX weights stream directly from Hugging Face CDN into the user's browser cache).
   - `_headers` max rule count = **100** (currently ~58). Always keep `'wasm-unsafe-eval'` in `script-src` and `https://huggingface.co https://*.hf.co` in `connect-src`.
   - Cloudflare Workers Free = **100k req/day, 10 ms CPU/invocation, 128 MB RAM**; Workers AI Free = **10,000 Neurons/day**. Keep heavy math/training client-side!

## Core Studio Engines (`shared/studio/`)
- `bivec-studio-io.js` — Hardened parser for `.xlsx` (multi-sheet), `.sav`/`.zsav` (native SPSS binary), `.csv`/`.tsv`, `.docx`, `.txt`. Stress-tested on 5,000 severely broken datasets (0 defects).
- `bivec-studio-stats.js` — Exact Table 1, BioPlot, DeLong ROC, Kaplan-Meier, Bland-Altman.
- `bivec-studio-reinert.js` — IRaMuTeQ Web (CHD, Similarity Network, 2D CA, `*variables`).
- `bivec-studio-ml.js` — **MIT AutoML + Deep Neural Network Engine (v25.0):** leakage-free k-fold CV (Ridge/Logistic/Softmax, CART + IF-THEN rules, Random Forest, Gradient Boosting GBDT, KNN), Deep MLP + Anomaly Autoencoder (Backprop, Adam, Cosine LR, Dropout, Early Stopping), K-Means++ + PCA, XAI Permutation Importance + What-If explainer, and Python (scikit-learn + PyTorch) / R / TRIPOD-AI / `.bivec-model.json` codegen.
- `bivec-studio-ml-charts.js` & `bivec-studio-ml-ui.js` — Publication SVGs + 5-language UI + opt-in Level 3 `@huggingface/transformers` (ONNX/WebGPU).
- `bivec-studio-export.js` — 600 DPI PackBits TIFF, PNG, SVG, Word `.docx`, and Anti-Reviewer `.zip`.

## Marca, menús y modo oscuro (no editar a mano en cada página)
- Menús en español: `tools/menus.py` (única fuente). Después de cambiarlo, ejecutar y subir `?v=` de `bivec-chrome.js`.
- Menús de en, pt, fr y de: `IDIOMAS` en el mismo `tools/menus.py`.
- Páginas ligeras: `tools/aligerar.py` pliega las secciones técnicas y pasa la autoría al final. Textos de portada: cortos, en español llano, sin siglas ni cifras técnicas.
- Logo, botón claro/oscuro, serie gráfica y medida del contenido: `tools/marca.py`. Página nueva con cabecera: ejecutar `menus.py` y `marca.py`.
- Dibujos por familia (tests, datos, riesgo, proyecto) y títulos: `tools/serie.py` escribe el bloque SERIE de `bivec-chrome.css`.
- Modo oscuro: `shared/bivec-theme.js` lo calcula desde los colores claros. Diseñar siempre en claro; no crear estilos oscuros aparte.
- Cambios importantes: agregar una línea en la bitácora de `impacto/index.html`.

## Quick Verification Commands (Works in OpenCode & Any Local Shell)
```bash
# 1. Syntax check all Studio & ML modules
for f in shared/studio/*.js shared/careless-audit/*.js; do node --check "$f" || exit 1; done

# 2. Run MIT AutoML + Deep Neural Network verification suite
node tests/verify_ml_engine.js

# 3. Validate sitemap XML and JSON-LD integrity
python3 -c 'import xml.etree.ElementTree as ET; r=ET.parse("sitemap.xml").getroot(); print("Sitemap URLs:", len(r))'
```

## Idiomas: solo cuatro (decisión del 29-12-2026)

El sitio y Studio se publican en español, inglés, portugués de Brasil y francés. La carpeta `de/` queda archivada: `_redirects` lleva sus direcciones a la página en inglés. No agregues alemán ni otro idioma.

Las páginas en `en/`, `pt/` y `fr/` marcadas con `"espejo": 1` en `tools/espejo/rutas.json` se generan desde la página en español con `python3 tools/espejo/espejo.py arma`: no las edites a mano. Si cambias la página en español o un archivo `shared/` que tenga copia en `shared/i18n/`, vuelve a ejecutar ese comando. Los textos viven en `tools/espejo/textos/`, las preguntas propias de cada idioma con sus fuentes en `tools/espejo/local.json` y las imágenes de ejemplo en `tools/espejo/imagenes.json`.

El menú, la marca, la barra del celular y el pie de en, pt y fr salen de la portada en español con `python3 tools/espejo/cabecera.py` (textos en `cabecera.json`); después ejecuta `espejo.py arma`. Un enlace aparece solo si su página existe en ese idioma. No uses `IDIOMAS` de `tools/menus.py` para esos tres idiomas.

#!/bin/sh
# Vuelve a armar todas las páginas en inglés, portugués y francés. Se repite hasta que nada cambia.
cd "$(dirname "$0")/../.." || exit 1
for i in 1 2 3; do
  python3 tools/espejo/espejo.py arma && python3 tools/espejo/cabecera.py && python3 tools/espejo/testes.py | grep -v palabras && python3 tools/espejo/propias.py && python3 tools/espejo/voluntariado1.py && python3 tools/espejo/espejo.py arma || exit 1
done
rm -rf tools/espejo/__pycache__ tools/__pycache__ tools/espejo/propias/__pycache__

#!/usr/bin/env python3
"""Regla híbrida de lectura en BIVEC Open Lab:
- Las 40+ páginas de referencia rápida, Studio, EN y subguías permanecen 100 % abiertas (sin acordeones de sección).
- En las 10 guías largas principales solo se pliegan 1–3 anexos técnicos extensos (fichas técnicas largas,
  tablas completas de baremos o comparativas amplias) con la etiqueta unificada 'Desplegar ▾'.
- Nunca se pliegan: la barra técnica inicial, la explicación principal ('¿Qué es...?'), las guías/descargas
  ni las preguntas frecuentes (evitando acordeones anidados).

Este script queda en modo auditoría (solo lectura) para evitar re-plegados masivos accidentales.
Uso: python3 tools/aligerar.py
"""
import glob, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

if __name__ == "__main__":
    pages = []
    for f in sorted(glob.glob(str(ROOT / "**/*.html"), recursive=True)):
        rel = str(pathlib.Path(f).relative_to(ROOT))
        s = open(f, encoding="utf-8", errors="ignore").read()
        n = len(re.findall(r'class="bvc-sec-acc"', s))
        if n:
            pages.append((n, rel))
    print(f"Auditoría híbrida: {len(pages)} páginas con bloques plegables (.bvc-sec-acc):")
    for n, rel in pages:
        print(f"  {n:2d}  {rel}")


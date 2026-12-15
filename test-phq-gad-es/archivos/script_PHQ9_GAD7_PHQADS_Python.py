"""
Módulo oficial Python — PHQ-9, GAD-7 y PHQ-ADS en Español (v1.0)
Autor: Jaime Alexander Imbaquingo Castro · BIVEC Open Lab (https://somosbivec.com/phq-gad/)
Licencia código: MIT | Ítems originales: dominio público (Pfizer, 2010)
"""
from __future__ import annotations

import csv
import sys
from pathlib import Path
from typing import Sequence

PHQ9_BANDS = [(0, 4, "Mínima o ausente"), (5, 9, "Leve"), (10, 14, "Moderada"), (15, 19, "Moderadamente severa"), (20, 27, "Severa")]
PHQ8_BANDS = [(0, 4, "Mínima o ausente"), (5, 9, "Leve"), (10, 14, "Moderada"), (15, 19, "Moderadamente severa"), (20, 24, "Severa")]
GAD7_BANDS = [(0, 4, "Mínima"), (5, 9, "Leve"), (10, 14, "Moderada"), (15, 21, "Severa")]
ADS16_BANDS = [(0, 9, "Mínimo"), (10, 19, "Leve"), (20, 29, "Moderado"), (30, 48, "Severo")]
ADS15_BANDS = [(0, 9, "Mínimo"), (10, 19, "Leve"), (20, 29, "Moderado"), (30, 45, "Severo")]


def _band(val: float | None, table: list[tuple[int, int, str]]) -> str | None:
    if val is None:
        return None
    s = int(round(val))
    for lo, hi, lbl in table:
        if lo <= s <= hi:
            return lbl
    return None


def score_phq_gad(
    phq: Sequence[int | None] | None = None,
    gad: Sequence[int | None] | None = None,
    mode: str = "phq9_gad7",
) -> dict:
    """Califica un protocolo PHQ-9, PHQ-8, GAD-7 y/o PHQ-ADS con reglas oficiales BIVEC v1.0."""
    phq9_score = phq8_score = phq2_score = None
    item9_val = None
    item9_alert = False
    prorated = False
    flags: list[str] = []

    if phq is not None:
        if mode in ("phq8", "phq8_gad7"):
            v8 = [x if x in (0, 1, 2, 3) else None for x in list(phq)[:8]]
            ans = [x for x in v8 if x is not None]
            if len(ans) == 8:
                phq8_score = float(sum(ans))
            elif len(ans) == 7:
                phq8_score = round((sum(ans) / 7.0) * 8.0, 2)
                prorated = True
                flags.append("DATOS_FALTANTES_PRORRATEADOS")
            else:
                flags.append("PHQ8_INVALIDO_POR_FALTANTES")
            if v8[0] is not None and v8[1] is not None:
                phq2_score = int(v8[0] + v8[1])
        else:
            v9 = [x if x in (0, 1, 2, 3) else None for x in list(phq)[:9]]
            item9_val = v9[8]
            if item9_val is not None and item9_val >= 1:
                item9_alert = True
                flags.append("ALERTA_ITEM_9_CLINICA")
            elif item9_val is None:
                flags.append("ITEM_9_OMITIDO_REQUIERE_VERIFICACION_CLINICA")
            ans9 = [x for x in v9 if x is not None]
            if len(ans9) == 9:
                phq9_score = float(sum(ans9))
                phq8_score = float(sum(v9[:8]))
            elif len(ans9) >= 7 and item9_val is not None:
                phq9_score = round((sum(ans9) / len(ans9)) * 9.0, 2)
                prorated = True
                flags.append("DATOS_FALTANTES_PRORRATEADOS")
                ans8 = [x for x in v9[:8] if x is not None]
                if len(ans8) >= 7:
                    phq8_score = round((sum(ans8) / len(ans8)) * 8.0, 2)
            elif len(ans9) >= 7 and item9_val is None:
                flags.append("PHQ9_BLOQUEADO_ITEM9_OMITIDO")
                ans8 = [x for x in v9[:8] if x is not None]
                if len(ans8) >= 7:
                    phq8_score = float(sum(ans8)) if len(ans8) == 8 else round((sum(ans8) / 7.0) * 8.0, 2)
            else:
                flags.append("PHQ9_INVALIDO_POR_FALTANTES")
            if v9[0] is not None and v9[1] is not None:
                phq2_score = int(v9[0] + v9[1])

    gad7_score = gad2_score = None
    if gad is not None:
        v7 = [x if x in (0, 1, 2, 3) else None for x in list(gad)[:7]]
        ans7 = [x for x in v7 if x is not None]
        if len(ans7) == 7:
            gad7_score = float(sum(ans7))
        elif len(ans7) == 6:
            gad7_score = round((sum(ans7) / 6.0) * 7.0, 2)
            prorated = True
            if "DATOS_FALTANTES_PRORRATEADOS" not in flags:
                flags.append("DATOS_FALTANTES_PRORRATEADOS")
        else:
            flags.append("GAD7_INVALIDO_POR_FALTANTES")
        if v7[0] is not None and v7[1] is not None:
            gad2_score = int(v7[0] + v7[1])

    ads16 = round(phq9_score + gad7_score, 2) if (phq9_score is not None and gad7_score is not None) else None
    ads15 = round(phq8_score + gad7_score, 2) if (phq8_score is not None and gad7_score is not None) else None

    return {
        "phq9_score": phq9_score,
        "phq9_band": _band(phq9_score, PHQ9_BANDS),
        "phq9_screen_pos": (phq9_score >= 10) if phq9_score is not None else None,
        "phq8_score": phq8_score,
        "phq8_band": _band(phq8_score, PHQ8_BANDS),
        "phq2_score": phq2_score,
        "item9_val": item9_val,
        "item9_crisis_alert": item9_alert,
        "gad7_score": gad7_score,
        "gad7_band": _band(gad7_score, GAD7_BANDS),
        "gad7_screen_pos": (gad7_score >= 10) if gad7_score is not None else None,
        "gad2_score": gad2_score,
        "phq_ads_16_score": ads16,
        "phq_ads_16_band": _band(ads16, ADS16_BANDS),
        "phq_ads_15_score": ads15,
        "phq_ads_15_band": _band(ads15, ADS15_BANDS),
        "prorated": prorated,
        "flags": flags,
    }


def classify_rci(t1: float, t2: float, scale: str = "PHQ9") -> str:
    rci = 7 if scale.upper() == "PHQ9" else 6
    delta = t2 - t1
    if delta <= -rci and t1 >= 10 and t2 < 10:
        return "Recuperación confiable"
    if delta <= -rci:
        return "Mejora confiable"
    if delta >= rci:
        return "Deterioro confiable"
    return "Sin cambio fiable"


if __name__ == "__main__":
    if len(sys.argv) == 3:
        inp, outp = Path(sys.argv[1]), Path(sys.argv[2])
        with inp.open("r", encoding="utf-8-sig") as f_in:
            rows = list(csv.DictReader(f_in))
        out_rows = []
        for row in rows:
            phq_v = [int(row[f"PHQ{i}"]) if row.get(f"PHQ{i}", "").strip().isdigit() else None for i in range(1, 10)]
            gad_v = [int(row[f"GAD{i}"]) if row.get(f"GAD{i}", "").strip().isdigit() else None for i in range(1, 8)]
            s = score_phq_gad(phq_v, gad_v)
            out_rows.append({**row, **{"PHQ9_Total": s["phq9_score"], "PHQ9_Nivel": s["phq9_band"], "GAD7_Total": s["gad7_score"], "GAD7_Nivel": s["gad7_band"], "PHQ_ADS_16": s["phq_ads_16_score"], "Alerta_Item9": int(s["item9_crisis_alert"])}})
        if out_rows:
            with outp.open("w", newline="", encoding="utf-8") as f_out:
                w = csv.DictWriter(f_out, fieldnames=list(out_rows[0].keys()))
                w.writeheader()
                w.writerows(out_rows)
            print(f"[OK] Calificados {len(out_rows)} registros -> {outp}")
    else:
        print("Uso CLI: python script_PHQ9_GAD7_PHQADS_Python.py entrada.csv salida.csv")

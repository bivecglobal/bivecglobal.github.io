#!/usr/bin/env python3
"""
BIVEC Open Lab: Calificador Determinista en Python para Copenhagen Burnout Inventory (CBI-19).
Manual Tecnico BIVEC-MT-04 v1.0 (https://somosbivec.com/burnout-laboral/)
Reglas: 3 subescalas independientes (0-100), inversion semantica unica en wb7,
        regla >= 50% de items validos (PB>=3/6, WB>=4/7, CB>=3/6), redondeo ROUND_HALF_UP.
"""
from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, Optional, Any

PB_IDS = ("pb1", "pb2", "pb3", "pb4", "pb5", "pb6")
WB_IDS = ("wb1", "wb2", "wb3", "wb4", "wb5", "wb6", "wb7")
CB_IDS = ("cb1", "cb2", "cb3", "cb4", "cb5", "cb6")
VALID_0_4 = {0, 1, 2, 3, 4}
VALID_0_100 = {0, 25, 50, 75, 100}


def round_half_up(value: float, decimals: int = 1) -> float:
    q = Decimal("10") ** (-decimals)
    return float(Decimal(str(value)).quantize(q, rounding=ROUND_HALF_UP))


def classify_band(score: Optional[float]) -> Optional[str]:
    if score is None:
        return None
    if score >= 100.0:
        return "Severo / Extremo"
    if score >= 75.0:
        return "Alto (prioridad de intervencion)"
    if score >= 50.0:
        return "Moderado (riesgo elevado)"
    return "Bajo / Sin indicios relevantes"


def score_cbi19(items: Dict[str, Any], scale_mode: str = "0_4", include_client: bool = True) -> Dict[str, Any]:
    """Calcula las tres subescalas independientes del CBI-19 sin suma global."""
    if scale_mode not in ("0_4", "0_100"):
        raise ValueError("scale_mode debe ser '0_4' o '0_100'")
    def conv(item_id: str) -> Optional[int]:
        raw = items.get(item_id)
        if raw is None or raw == "" or isinstance(raw, bool):
            return None
        try:
            dec = Decimal(str(raw).strip())
            if dec != int(dec):
                return None
            num = int(dec)
        except Exception:
            return None
        is_rev = (item_id == "wb7")
        if scale_mode == "0_4":
            if num not in VALID_0_4:
                return None
            return (4 - num) * 25 if is_rev else num * 25
        elif scale_mode == "0_100":
            if num not in VALID_0_100:
                return None
            return 100 - num if is_rev else num
        raise ValueError("scale_mode debe ser '0_4' o '0_100'")

    def calc_sub(ids, min_k):
        vals = [v for v in (conv(i) for i in ids) if v is not None]
        if len(vals) < min_k:
            return {"answered": len(vals), "total": len(ids), "score": None, "band": None, "high_risk": None}
        mean_val = round_half_up(sum(vals) / len(vals), 1)
        return {
            "answered": len(vals),
            "total": len(ids),
            "score": mean_val,
            "band": classify_band(mean_val),
            "high_risk": mean_val >= 50.0,
        }

    pb = calc_sub(PB_IDS, 3)
    wb = calc_sub(WB_IDS, 4)
    cb = calc_sub(CB_IDS, 3) if include_client else {"answered": 0, "total": 6, "score": None, "band": "Omitida (sin trato con clientes)", "high_risk": None}
    pb_alert = (pb["score"] is not None and pb["score"] >= 75.0)
    return {
        "instrument": "cbi19",
        "version": "1.0.0",
        "global_score": None,
        "subscales": {"PB": pb, "WB": wb, "CB": cb},
        "clinical_safety_alert_pb75": pb_alert,
        "recommended_screen": "/test-phq-gad-es/" if pb_alert else None,
    }


if __name__ == "__main__":
    sample = {
        "pb1": 3, "pb2": 3, "pb3": 4, "pb4": 2, "pb5": 3, "pb6": 2,
        "wb1": 4, "wb2": 3, "wb3": 3, "wb4": 4, "wb5": 3, "wb6": 2, "wb7": 1,
        "cb1": 2, "cb2": 2, "cb3": 1, "cb4": 3, "cb5": 2, "cb6": 1,
    }
    import json
    print(json.dumps(score_cbi19(sample), ensure_ascii=False, indent=2))

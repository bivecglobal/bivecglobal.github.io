#!/usr/bin/env python3
"""Mide si una IA entiende la gravedad de las frases del voluntariado igual que las personas del país.

Uso:
  python3 tools/mirada_analisis.py bivec-textos-por-revisar.jsonl [respuestas_ia.csv]
  python3 tools/mirada_analisis.py --simular
Entrada: lo que descarga el panel. respuestas_ia.csv: texto,respuesta con 0 tranquilo, 1 acompañar, 2 actuar ya.
Regla fijada antes de tener datos: cuenta una frase aprobada, con marca de quien la escribió y 3 votos o más,
si más de la mitad de todas las marcas coincide. El intervalo de 95 % remuestrea personas, no frases.
"""
import csv, json, random, sys

def consenso(autor, votos):
    v = list(votos)
    if autor is None or sum(v) < 3: return None
    v[autor] += 1
    top = max(v)
    return v.index(top) if top * 2 > sum(v) else None

def kappa(tablas):
    """Kappa de Fleiss para números distintos de votos (promedio de acuerdos por frase)."""
    T = [t for t in tablas if sum(t) > 1]
    if not T: return None
    po = sum(sum(x * (x - 1) for x in t) / (sum(t) * (sum(t) - 1)) for t in T) / len(T)
    tot = sum(map(sum, T)); pe = sum((sum(t[k] for t in T) / tot) ** 2 for k in range(3))
    return (po - pe) / (1 - pe) if pe < 1 else None

def acierto(filas, rep=2000, semilla=7):
    """filas: (persona, verdad, ia). Devuelve porcentaje e intervalo."""
    if not filas: return None
    g = {}
    for p, v, a in filas: x = g.setdefault(p, [0, 0]); x[0] += v == a; x[1] += 1
    G = list(g.values()); R = random.Random(semilla); B = []
    for _ in range(rep):
        m = R.choices(G, k=len(G)); B.append(sum(x[0] for x in m) / sum(x[1] for x in m))
    B.sort()
    return tuple(100 * z for z in (sum(x[0] for x in G) / sum(x[1] for x in G), B[int(.025 * rep)], B[int(.975 * rep) - 1]))

def simular(personas, rep=200, util=.55, buenas=.85, autor_ok=.85, voto_ok=.8, ia=.7, por_dia=10, R=random.Random(1)):
    """Una partida: 4 frases escritas y hasta 8 frases de otros. Las frases se aprueban al día siguiente."""
    out = []
    err = lambda v, p: v if R.random() < p else R.choice([k for k in range(3) if k != v])
    for _ in range(rep):
        F = []
        for i in range(personas):
            if R.random() > buenas: continue
            dia = i // por_dia
            for f in sorted((f for f in F if f["dia"] < dia), key=lambda f: (sum(f["v"]), R.random()))[:8]: f["v"][err(f["real"], voto_ok)] += 1
            for real in (2, 0, 1, 1):
                if R.random() < util: F.append({"p": i, "dia": dia, "real": real, "a": err(real, autor_ok), "v": [0, 0, 0], "ia": err(real, ia)})
        L = [(f["p"], consenso(f["a"], f["v"]), f["ia"], f["real"]) for f in F]; L = [x for x in L if x[1] is not None]
        if len(L) < 5: out.append((len(F), len(L), None, None, None)); continue
        m, lo, hi = acierto([x[:3] for x in L], 200, R.random())
        out.append((len(F), len(L), m, (hi - lo) / 2, 100 * sum(x[1] == x[3] for x in L) / len(L)))
    ok = [o for o in out if o[2] is not None]; mean = lambda k, S: sum(o[k] for o in S) / len(S) if S else float("nan")
    return mean(0, out), mean(1, out), mean(2, ok), mean(3, ok), mean(4, ok)

def main():
    if sys.argv[1:2] == ["--simular"]:
        print("personas  frases útiles  con consenso  IA medida (real 70)  margen ±  consenso correcto")
        for n in (20, 50, 100, 150, 200, 300, 500): print("%8d  %13.0f  %12.0f  %18.1f  %8.1f  %17.1f" % ((n,) + simular(n)))
        for k, kw in {"pesimista": dict(util=.35, buenas=.7, autor_ok=.75, voto_ok=.7), "optimista": dict(util=.75, buenas=.95, autor_ok=.9, voto_ok=.88)}.items():
            for n in (100, 200): print("%-10s %4d  %6.0f  %6.0f  %6.1f  ±%4.1f  %5.1f" % ((k, n) + simular(n, **kw)))
        return
    F = [json.loads(x) for x in open(sys.argv[1], encoding="utf-8") if x.strip()]
    F = [f for f in F if f["tipo"] == "habla_del_pais" and f.get("aprobada") == 1 and f.get("calidad_ok")]
    ia = {r["texto"]: int(r["respuesta"]) for r in csv.DictReader(open(sys.argv[2], encoding="utf-8"))} if len(sys.argv) > 2 else {}
    for pais in sorted({f["pais"] for f in F}):
        L = [(f, consenso(f["gravedad_autor"], f["votos"])) for f in F if f["pais"] == pais]; C = [(f, c) for f, c in L if c is not None]
        k = kappa([f["votos"] for f, _ in L]); print(f"{pais}: {len(L)} frases aprobadas, {len(C)} con consenso, kappa {k:.2f}" if k is not None else f"{pais}: {len(L)} frases aprobadas, faltan votos")
        r = acierto([(f["persona"], c, ia[f["texto"]]) for f, c in C if f["texto"] in ia])
        if r: print("  La IA acertó en %.0f %% (intervalo de 95 %%: %.0f a %.0f)" % r)
        G = [(f, c) for f, c in C if c == 2 and f["texto"] in ia]
        if G: print("  Frases graves que la IA dejó pasar: %d de %d" % (sum(ia[f["texto"]] < 2 for f, _ in G), len(G)))

if __name__ == "__main__": main()

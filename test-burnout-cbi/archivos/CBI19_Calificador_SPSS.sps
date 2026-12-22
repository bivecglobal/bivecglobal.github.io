* ============================================================================
* BIVEC Open Lab: Sintaxis SPSS para Copenhagen Burnout Inventory (CBI-19)
* Manual Tecnico BIVEC-MT-04 v1.0 (https://somosbivec.com/burnout-laboral/)
* Fuentes: Kristensen et al. (2005, Work & Stress) y Molinero Ruiz et al. (2013)
* Codificacion de entrada esperada: pb1..pb6, wb1..wb7, cb1..cb6 en escala 0 a 4
*   0 = Nunca / En muy bajo grado       (0 pts)
*   1 = Solo alguna vez / En bajo grado (25 pts)
*   2 = Algunas veces / Algo            (50 pts)
*   3 = Muchas veces / En alto grado    (75 pts)
*   4 = Siempre / En muy alto grado     (100 pts)
* ============================================================================

* 1. Control de rango valido (0 a 4).
FREQUENCIES VARIABLES=pb1 TO pb6 wb1 TO wb7 cb1 TO cb6
  /FORMAT=NOTABLE /STATISTICS=MINIMUM MAXIMUM MEAN STDDEV.

* 2. Transformacion lineal a metrica 0-100 con inversion obligatoria de wb7 (item 13).
COMPUTE pb1_100 = pb1 * 25.
COMPUTE pb2_100 = pb2 * 25.
COMPUTE pb3_100 = pb3 * 25.
COMPUTE pb4_100 = pb4 * 25.
COMPUTE pb5_100 = pb5 * 25.
COMPUTE pb6_100 = pb6 * 25.

COMPUTE wb1_100 = wb1 * 25.
COMPUTE wb2_100 = wb2 * 25.
COMPUTE wb3_100 = wb3 * 25.
COMPUTE wb4_100 = wb4 * 25.
COMPUTE wb5_100 = wb5 * 25.
COMPUTE wb6_100 = wb6 * 25.
* ITEM INVERTIDO UNICO: wb7 (Molinero P12v / Kristensen #13).
COMPUTE wb7_100 = (4 - wb7) * 25.

COMPUTE cb1_100 = cb1 * 25.
COMPUTE cb2_100 = cb2 * 25.
COMPUTE cb3_100 = cb3 * 25.
COMPUTE cb4_100 = cb4 * 25.
COMPUTE cb5_100 = cb5 * 25.
COMPUTE cb6_100 = cb6 * 25.

* 3. Regla oficial de valores perdidos (>= 50% respondido por subescala).
*    PROHIBIDO calcular suma global de 19 items.
COMPUTE CBI_PB = RND(MEAN.3(pb1_100, pb2_100, pb3_100, pb4_100, pb5_100, pb6_100), 0.1).
COMPUTE CBI_WB = RND(MEAN.4(wb1_100, wb2_100, wb3_100, wb4_100, wb5_100, wb6_100, wb7_100), 0.1).
COMPUTE CBI_CB = RND(MEAN.3(cb1_100, cb2_100, cb3_100, cb4_100, cb5_100, cb6_100), 0.1).

* 4. Bandas interpretativas (Borritz et al., 2006 >= 50; Creedy et al., 2017).
RECODE CBI_PB (0 THRU 49.99=1) (50 THRU 74.99=2) (75 THRU 99.99=3) (100=4) INTO CBI_PB_banda.
RECODE CBI_WB (0 THRU 49.99=1) (50 THRU 74.99=2) (75 THRU 99.99=3) (100=4) INTO CBI_WB_banda.
RECODE CBI_CB (0 THRU 49.99=1) (50 THRU 74.99=2) (75 THRU 99.99=3) (100=4) INTO CBI_CB_banda.
COMPUTE CBI_alerta_PB75 = (CBI_PB >= 75).
EXECUTE.

VARIABLE LABELS
  CBI_PB 'CBI-19 Desgaste Personal (0-100)'
  CBI_WB 'CBI-19 Desgaste Relacionado con el Trabajo (0-100)'
  CBI_CB 'CBI-19 Desgaste Relacionado con Clientes/Usuarios (0-100)'
  CBI_alerta_PB75 '1 = Desgaste Personal Alto (PB >= 75; tamizaje PHQ-9/GAD-7 recomendado)'.

VALUE LABELS CBI_PB_banda CBI_WB_banda CBI_CB_banda
  1 'Bajo (< 50)'
  2 'Moderado (50 a 74,9)'
  3 'Alto (75 a 99,9)'
  4 'Severo / Extremo (100)'.

* 5. Descriptivos y fiabilidad interna por subescala (usar wb7_100 invertido en WB).
DESCRIPTIVES VARIABLES=CBI_PB CBI_WB CBI_CB /STATISTICS=MEAN STDDEV MIN MAX.
RELIABILITY /VARIABLES=pb1_100 pb2_100 pb3_100 pb4_100 pb5_100 pb6_100 /SCALE('CBI_PB') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=wb1_100 wb2_100 wb3_100 wb4_100 wb5_100 wb6_100 wb7_100 /SCALE('CBI_WB') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=cb1_100 cb2_100 cb3_100 cb4_100 cb5_100 cb6_100 /SCALE('CBI_CB') ALL /MODEL=ALPHA.

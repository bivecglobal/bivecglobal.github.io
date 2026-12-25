* BIVEC Open Lab - Sintaxis Oficial SPSS para Escala de Autoestima de Rosenberg (RSES-10).
* Fuente: Rosenberg (1965); adaptacion al espanol: Vazquez Morejon et al. (2004) y Martin-Albo et al. (2007).
* Codificacion de entrada esperada por item (RSES01 a RSES10):
*   1 = Muy en desacuerdo | 2 = En desacuerdo | 3 = De acuerdo | 4 = Muy de acuerdo.
* Items directos: 1, 2, 4, 6, 7.
* Items invertidos: 3, 5, 8, 9, 10 (5 - valor).

COMPUTE RSES03_R = 5 - RSES03.
COMPUTE RSES05_R = 5 - RSES05.
COMPUTE RSES08_R = 5 - RSES08.
COMPUTE RSES09_R = 5 - RSES09.
COMPUTE RSES10_R = 5 - RSES10.
EXECUTE.

* Puntaje total RSES-10 (rango 10 a 40; requiere minimo 8 items respondidos).
COMPUTE RSES_TOTAL = MEAN.8(RSES01, RSES02, RSES03_R, RSES04, RSES05_R, RSES06, RSES07, RSES08_R, RSES09_R, RSES10_R) * 10.
VARIABLE LABELS RSES_TOTAL 'Autoestima global Rosenberg (10-40)'.

* Categorias normativas en espanol (<25 Baja, 26-29 Media, 30-40 Elevada).
RECODE RSES_TOTAL (LOWEST THRU 25 = 1) (25.0001 THRU 29 = 2) (29.0001 THRU HIGHEST = 3) INTO RSES_NIVEL.
VALUE LABELS RSES_NIVEL 1 'Autoestima baja (<25)' 2 'Autoestima media (26-29)' 3 'Autoestima elevada (30-40)'.
EXECUTE.

RELIABILITY
  /VARIABLES=RSES01 RSES02 RSES03_R RSES04 RSES05_R RSES06 RSES07 RSES08_R RSES09_R RSES10_R
  /SCALE('RSES-10') ALL
  /MODEL=ALPHA
  /STATISTICS=DESCRIPTIVE SCALE
  /SUMMARY=TOTAL.

* =========================================================================.
* SINTAXIS OFICIAL SPSS — PHQ-9, GAD-7 y PHQ-ADS EN ESPAÑOL (v1.0)
* Autor: Jaime Alexander Imbaquingo Castro · BIVEC Open Lab (somosbivec.com)
* Aviso legal: Ítems originales de Spitzer, Williams, Kroenke et al. (Pfizer, 2010).
* Requisitos de columnas: PHQ1 a PHQ9 y GAD1 a GAD7 codificados de 0 a 3.
*   0 = Ningún día | 1 = Varios días | 2 = Más de la mitad | 3 = Casi todos los días
* =========================================================================.

* 1. Validación de rango (valores fuera de 0..3 pasan a SYSMIS).
DO REPEAT v = PHQ1 TO PHQ9 GAD1 TO GAD7.
  IF (v < 0 OR v > 3) v = $SYSMIS.
END REPEAT.

* 2. Conteo de respuestas válidas y alerta obligatoria Ítem 9.
COMPUTE n_phq9 = NVALID(PHQ1 TO PHQ9).
COMPUTE n_phq8 = NVALID(PHQ1 TO PHQ8).
COMPUTE n_gad7 = NVALID(GAD1 TO GAD7).

COMPUTE Alerta_Item9 = $SYSMIS.
IF (NOT MISSING(PHQ9)) Alerta_Item9 = (PHQ9 >= 1).

* 3. Puntuaciones directas con regla oficial de prorrateo y seguridad Ítem 9.
*    - PHQ-9: completo (9/9) o prorrateado con 7-8/9 SOLO si PHQ9 (ítem 9) no falta.
*    - PHQ-8: completo (8/8) o prorrateado con 7/8.
*    - GAD-7: completo (7/7) o prorrateado con 6/7.
COMPUTE PHQ9_Total = $SYSMIS.
IF (n_phq9 = 9) PHQ9_Total = SUM(PHQ1 TO PHQ9).
IF (n_phq9 >= 7 AND n_phq9 < 9 AND NOT MISSING(PHQ9)) PHQ9_Total = RND((SUM(PHQ1 TO PHQ9) / n_phq9) * 9, 0.01).

COMPUTE PHQ8_Total = $SYSMIS.
IF (n_phq8 = 8) PHQ8_Total = SUM(PHQ1 TO PHQ8).
IF (n_phq8 = 7) PHQ8_Total = RND((SUM(PHQ1 TO PHQ8) / 7) * 8, 0.01).

COMPUTE PHQ2_Total = $SYSMIS.
IF (NVALID(PHQ1, PHQ2) = 2) PHQ2_Total = PHQ1 + PHQ2.

COMPUTE GAD7_Total = $SYSMIS.
IF (n_gad7 = 7) GAD7_Total = SUM(GAD1 TO GAD7).
IF (n_gad7 = 6) GAD7_Total = RND((SUM(GAD1 TO GAD7) / 6) * 7, 0.01).

COMPUTE GAD2_Total = $SYSMIS.
IF (NVALID(GAD1, GAD2) = 2) GAD2_Total = GAD1 + GAD2.

COMPUTE PHQ_ADS_16 = $SYSMIS.
IF (NOT MISSING(PHQ9_Total) AND NOT MISSING(GAD7_Total)) PHQ_ADS_16 = RND(PHQ9_Total + GAD7_Total, 0.01).

COMPUTE PHQ_ADS_15 = $SYSMIS.
IF (NOT MISSING(PHQ8_Total) AND NOT MISSING(GAD7_Total)) PHQ_ADS_15 = RND(PHQ8_Total + GAD7_Total, 0.01).

* 4. Categorías clínicas de gravedad y cribado positivo (>= 10).
COMPUTE PHQ9_Round = RND(PHQ9_Total).
RECODE PHQ9_Round (0 THRU 4 = 1) (5 THRU 9 = 2) (10 THRU 14 = 3) (15 THRU 19 = 4) (20 THRU 27 = 5) INTO PHQ9_Nivel.
COMPUTE PHQ9_Positivo = (PHQ9_Total >= 10).

COMPUTE GAD7_Round = RND(GAD7_Total).
RECODE GAD7_Round (0 THRU 4 = 1) (5 THRU 9 = 2) (10 THRU 14 = 3) (15 THRU 21 = 4) INTO GAD7_Nivel.
COMPUTE GAD7_Positivo = (GAD7_Total >= 10).

COMPUTE ADS16_Round = RND(PHQ_ADS_16).
RECODE ADS16_Round (0 THRU 9 = 1) (10 THRU 19 = 2) (20 THRU 29 = 3) (30 THRU 48 = 4) INTO PHQ_ADS_Nivel.

* 5. Bandera básica de calidad (preserva respuestas 0..0 asintomáticas; marca 16 idénticos > 0).
COMPUTE min16 = MIN(PHQ1 TO PHQ9, GAD1 TO GAD7).
COMPUTE max16 = MAX(PHQ1 TO PHQ9, GAD1 TO GAD7).
COMPUTE Flag_Identico_NoCero = (n_phq9 = 9 AND n_gad7 = 7 AND min16 = max16 AND min16 > 0).
COMPUTE Incluir_Analisis = (NOT MISSING(PHQ9_Total) AND NOT MISSING(GAD7_Total) AND Flag_Identico_NoCero = 0).

* 6. Etiquetas formales.
VARIABLE LABELS
  PHQ9_Total 'PHQ-9 Puntuación total depresión (0-27)'
  PHQ8_Total 'PHQ-8 Puntuación total sin ítem 9 (0-24)'
  GAD7_Total 'GAD-7 Puntuación total ansiedad (0-21)'
  PHQ_ADS_16 'PHQ-ADS-16 Malestar emocional combinado (0-48)'
  PHQ_ADS_15 'PHQ-ADS-15 Malestar combinado sin ítem 9 (0-45)'
  Alerta_Item9 'Alerta clínica Ítem 9 (ideación de muerte o autolesión >= 1)'
  Incluir_Analisis 'Bandera de validez BIVEC (1 = Incluir en análisis)'.

VALUE LABELS PHQ9_Nivel
  1 'Mínima o ausente (0-4)'
  2 'Leve (5-9)'
  3 'Moderada (10-14)'
  4 'Moderadamente severa (15-19)'
  5 'Severa (20-27)'.

VALUE LABELS GAD7_Nivel
  1 'Mínima (0-4)'
  2 'Leve (5-9)'
  3 'Moderada (10-14)'
  4 'Severa (15-21)'.

VALUE LABELS PHQ_ADS_Nivel
  1 'Mínimo (0-9)'
  2 'Leve (10-19)'
  3 'Moderado (20-29)'
  4 'Severo (30-48)'.

VALUE LABELS Alerta_Item9 PHQ9_Positivo GAD7_Positivo Incluir_Analisis
  0 'No'
  1 'Sí'.

* 7. Bloque opcional de Cambio Confiable (RCI Jacobson-Truax) si existen T1 y T2.
*    (Descomentar si su base contiene PHQ9_T1, PHQ9_T2, GAD7_T1, GAD7_T2):
* COMPUTE Delta_PHQ9 = PHQ9_T2 - PHQ9_T1.
* COMPUTE RCI_PHQ9_Mejora = (Delta_PHQ9 <= -7).
* COMPUTE Recuperacion_PHQ9 = (PHQ9_T1 >= 10 AND PHQ9_T2 < 10 AND Delta_PHQ9 <= -7).
* COMPUTE Delta_GAD7 = GAD7_T2 - GAD7_T1.
* COMPUTE RCI_GAD7_Mejora = (Delta_GAD7 <= -6).
* COMPUTE Recuperacion_GAD7 = (GAD7_T1 >= 10 AND GAD7_T2 < 10 AND Delta_GAD7 <= -6).
* COMPUTE Delta_ADS = PHQ_ADS_T2 - PHQ_ADS_T1.
* COMPUTE RCI_ADS_Mejora = (Delta_ADS <= -12).

EXECUTE.
FREQUENCIES VARIABLES = PHQ9_Nivel GAD7_Nivel PHQ_ADS_Nivel Alerta_Item9 Incluir_Analisis.
DESCRIPTIVES VARIABLES = PHQ9_Total GAD7_Total PHQ_ADS_16 /STATISTICS=MEAN STDDEV MIN MAX.

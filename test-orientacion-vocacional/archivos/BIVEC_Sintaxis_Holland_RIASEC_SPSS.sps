* ============================================================================
* BIVEC Open Lab — Sintaxis SPSS para Orientación Vocacional (Holland / O*NET Mini-IP)
* 30 reactivos oficiales en español (escala 0..4), 6 escalas RIASEC (rango 0..20)
* Fuente ítems: USDOL/ETA O*NET Career Exploration Tools (O*NET Tools Developer License)
* Documentación y versión online: https://somosbivec.com/orientacion-vocacional/
* ============================================================================

* 1. Verificar rango válido (0 = Me disgusta mucho ... 4 = Me gusta mucho).
FREQUENCIES VARIABLES=IP01 TO IP30 /FORMAT=NOTABLE /STATISTICS=MINIMUM MAXIMUM MEAN STDDEV.

* 2. Cálculo prorrateado exacto (permite máximo 1 omisión por escala de 5 ítems).
COMPUTE R_Realista       = MEAN.4(IP01, IP07, IP13, IP19, IP25) * 5.
COMPUTE I_Investigativo  = MEAN.4(IP02, IP08, IP14, IP20, IP26) * 5.
COMPUTE A_Artistico      = MEAN.4(IP03, IP09, IP15, IP21, IP27) * 5.
COMPUTE S_Social         = MEAN.4(IP04, IP10, IP16, IP22, IP28) * 5.
COMPUTE E_Empresarial    = MEAN.4(IP05, IP11, IP17, IP23, IP29) * 5.
COMPUTE C_Convencional   = MEAN.4(IP06, IP12, IP18, IP24, IP30) * 5.

* 3. Índice de diferenciación vocacional (amplitud <= 2 sugiere perfil plano / indiferenciado).
COMPUTE RIASEC_Max       = MAX(R_Realista, I_Investigativo, A_Artistico, S_Social, E_Empresarial, C_Convencional).
COMPUTE RIASEC_Min       = MIN(R_Realista, I_Investigativo, A_Artistico, S_Social, E_Empresarial, C_Convencional).
COMPUTE RIASEC_Amplitud  = RIASEC_Max - RIASEC_Min.
COMPUTE Perfil_Plano     = (RIASEC_Amplitud <= 2).
EXECUTE.

VARIABLE LABELS
  R_Realista 'Holland Realista (0-20)'
  I_Investigativo 'Holland Investigativo (0-20)'
  A_Artistico 'Holland Artístico (0-20)'
  S_Social 'Holland Social (0-20)'
  E_Empresarial 'Holland Empresarial (0-20)'
  C_Convencional 'Holland Convencional (0-20)'
  RIASEC_Amplitud 'Diferenciación vocacional (Máx - Mín)'
  Perfil_Plano '1 = Perfil indiferenciado (amplitud <= 2)'.

* 4. Descriptivos y fiabilidad interna (Alfa de Cronbach por escala).
DESCRIPTIVES VARIABLES=R_Realista I_Investigativo A_Artistico S_Social E_Empresarial C_Convencional RIASEC_Amplitud
  /STATISTICS=MEAN STDDEV MIN MAX.

RELIABILITY /VARIABLES=IP01 IP07 IP13 IP19 IP25 /SCALE('R_Realista') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=IP02 IP08 IP14 IP20 IP26 /SCALE('I_Investigativo') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=IP03 IP09 IP15 IP21 IP27 /SCALE('A_Artistico') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=IP04 IP10 IP16 IP22 IP28 /SCALE('S_Social') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=IP05 IP11 IP17 IP23 IP29 /SCALE('E_Empresarial') ALL /MODEL=ALPHA.
RELIABILITY /VARIABLES=IP06 IP12 IP18 IP24 IP30 /SCALE('C_Convencional') ALL /MODEL=ALPHA.

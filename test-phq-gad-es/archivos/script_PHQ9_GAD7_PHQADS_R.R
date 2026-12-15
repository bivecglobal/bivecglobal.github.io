# =========================================================================
# SCRIPT OFICIAL R — PHQ-9, GAD-7 y PHQ-ADS EN ESPAÑOL (v1.0)
# Autor: Jaime Alexander Imbaquingo Castro · BIVEC Open Lab (somosbivec.com)
# Licencia código: MIT | Ítems originales: dominio público (Pfizer, 2010)
# =========================================================================

calificar_phq_gad_bivec <- function(df,
                                    phq_cols = paste0("PHQ", 1:9),
                                    gad_cols = paste0("GAD", 1:7)) {
  out <- df
  has_phq9 <- all(phq_cols %in% names(df))
  has_phq8 <- all(phq_cols[1:8] %in% names(df))
  has_gad7 <- all(gad_cols %in% names(df))

  if (has_phq9) {
    M9 <- as.matrix(df[, phq_cols, drop = FALSE])
    M9[!(M9 %in% 0:3)] <- NA_real_
    n9 <- rowSums(!is.na(M9))
    item9 <- M9[, 9]
    out$Alerta_Item9 <- ifelse(is.na(item9), NA, item9 >= 1)
    out$PHQ9_Total <- ifelse(
      n9 == 9, rowSums(M9),
      ifelse(n9 >= 7 & !is.na(item9), round((rowSums(M9, na.rm = TRUE) / n9) * 9, 2), NA_real_)
    )
    r9 <- round(out$PHQ9_Total)
    out$PHQ9_Nivel <- cut(r9, breaks = c(-1, 4, 9, 14, 19, 27),
                          labels = c("Mínima o ausente", "Leve", "Moderada", "Moderadamente severa", "Severa"))
    out$PHQ9_Positivo <- out$PHQ9_Total >= 10
  }

  if (has_phq8) {
    M8 <- as.matrix(df[, phq_cols[1:8], drop = FALSE])
    M8[!(M8 %in% 0:3)] <- NA_real_
    n8 <- rowSums(!is.na(M8))
    out$PHQ8_Total <- ifelse(
      n8 == 8, rowSums(M8),
      ifelse(n8 == 7, round((rowSums(M8, na.rm = TRUE) / 7) * 8, 2), NA_real_)
    )
    out$PHQ2_Total <- ifelse(!is.na(M8[, 1]) & !is.na(M8[, 2]), M8[, 1] + M8[, 2], NA_real_)
  }

  if (has_gad7) {
    MG <- as.matrix(df[, gad_cols, drop = FALSE])
    MG[!(MG %in% 0:3)] <- NA_real_
    ng <- rowSums(!is.na(MG))
    out$GAD7_Total <- ifelse(
      ng == 7, rowSums(MG),
      ifelse(ng == 6, round((rowSums(MG, na.rm = TRUE) / 6) * 7, 2), NA_real_)
    )
    rg <- round(out$GAD7_Total)
    out$GAD7_Nivel <- cut(rg, breaks = c(-1, 4, 9, 14, 21),
                          labels = c("Mínima", "Leve", "Moderada", "Severa"))
    out$GAD7_Positivo <- out$GAD7_Total >= 10
    out$GAD2_Total <- ifelse(!is.na(MG[, 1]) & !is.na(MG[, 2]), MG[, 1] + MG[, 2], NA_real_)
  }

  if (has_phq9 && has_gad7) {
    out$PHQ_ADS_16 <- ifelse(!is.na(out$PHQ9_Total) & !is.na(out$GAD7_Total),
                             round(out$PHQ9_Total + out$GAD7_Total, 2), NA_real_)
    ra <- round(out$PHQ_ADS_16)
    out$PHQ_ADS_Nivel <- cut(ra, breaks = c(-1, 9, 19, 29, 48),
                             labels = c("Mínimo", "Leve", "Moderado", "Severo"))
  }
  if (has_phq8 && has_gad7) {
    out$PHQ_ADS_15 <- ifelse(!is.na(out$PHQ8_Total) & !is.na(out$GAD7_Total),
                             round(out$PHQ8_Total + out$GAD7_Total, 2), NA_real_)
  }
  return(out)
}

evaluar_cambio_rci_bivec <- function(t1, t2, escala = c("PHQ9", "GAD7")) {
  escala <- match.arg(escala)
  rci <- if (escala == "PHQ9") 7 else 6
  delta <- t2 - t1
  ifelse(is.na(delta), NA_character_,
    ifelse(delta <= -rci & t1 >= 10 & t2 < 10, "Recuperación confiable",
      ifelse(delta <= -rci, "Mejora confiable",
        ifelse(delta >= rci, "Deterioro confiable", "Sin cambio fiable"))))
}

# Ejemplo mínimo de ejecución:
# datos <- read.csv("mis_respuestas.csv")
# resultado <- calificar_phq_gad_bivec(datos)
# write.csv(resultado, "mis_respuestas_calificadas.csv", row.names = FALSE)

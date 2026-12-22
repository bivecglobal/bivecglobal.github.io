# ==============================================================================
# BIVEC Open Lab: Calificador Determinista en R para Burnout Laboral (CBI-19)
# Manual Tecnico BIVEC-MT-04 v1.0 (https://somosbivec.com/burnout-laboral/)
# Reglas: 3 subescalas independientes (0-100), wb7 invertido, regla >= 50% validos,
#         redondeo estricto ROUND_HALF_UP (sin redondeo bancario).
# ==============================================================================

round_half_up <- function(x, digits = 1) {
  ifelse(is.na(x), NA_real_, floor(x * 10^digits + 0.5 + 1e-12) / 10^digits)
}

classify_cbi_band <- function(score) {
  ifelse(is.na(score), NA_character_,
    ifelse(score >= 100, "Severo / Extremo",
      ifelse(score >= 75, "Alto (prioridad de intervencion)",
        ifelse(score >= 50, "Moderado (riesgo elevado)", "Bajo / Sin indicios relevantes"))))
}

score_cbi19_df <- function(df, scale_mode = c("0_4", "0_100")) {
  scale_mode <- match.arg(scale_mode)
  pb_cols <- paste0("pb", 1:6)
  wb_cols <- paste0("wb", 1:7)
  cb_cols <- paste0("cb", 1:6)

  to_100 <- function(v, reverse = FALSE) {
    v <- suppressWarnings(as.numeric(v))
    if (scale_mode == "0_4") {
      v[!(v %in% 0:4)] <- NA_real_
      if (reverse) (4 - v) * 25 else v * 25
    } else {
      v[!(v %in% c(0, 25, 50, 75, 100))] <- NA_real_
      if (reverse) 100 - v else v
    }
  }

  score_sub <- function(cols, min_k, rev_col = NULL) {
    present <- intersect(cols, names(df))
    if (length(present) == 0) return(rep(NA_real_, nrow(df)))
    mat <- sapply(present, function(col) to_100(df[[col]], reverse = identical(col, rev_col)))
    if (is.null(dim(mat))) mat <- matrix(mat, nrow = nrow(df))
    n_valid <- rowSums(!is.na(mat))
    raw_mean <- ifelse(n_valid >= min_k, rowMeans(mat, na.rm = TRUE), NA_real_)
    round_half_up(raw_mean, 1)
  }

  df$CBI_PB <- score_sub(pb_cols, min_k = 3)
  df$CBI_WB <- score_sub(wb_cols, min_k = 4, rev_col = "wb7")
  df$CBI_CB <- score_sub(cb_cols, min_k = 3)
  df$CBI_PB_banda <- classify_cbi_band(df$CBI_PB)
  df$CBI_WB_banda <- classify_cbi_band(df$CBI_WB)
  df$CBI_CB_banda <- classify_cbi_band(df$CBI_CB)
  df$CBI_alerta_PB75 <- !is.na(df$CBI_PB) & df$CBI_PB >= 75
  df
}

# Ejemplo rapido verificable:
if (sys.nframe() == 0) {
  demo <- data.frame(
    pb1=3, pb2=3, pb3=4, pb4=2, pb5=3, pb6=2,
    wb1=4, wb2=3, wb3=3, wb4=4, wb5=3, wb6=2, wb7=1,
    cb1=2, cb2=2, cb3=1, cb4=3, cb5=2, cb6=1
  )
  print(score_cbi19_df(demo)[, c("CBI_PB", "CBI_WB", "CBI_CB", "CBI_PB_banda", "CBI_alerta_PB75")])
}

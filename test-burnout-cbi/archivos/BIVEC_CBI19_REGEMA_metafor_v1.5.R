# ==============================================================================
# BIVEC_CBI19_REGEMA_metafor_v1.5.R
# Reproduccion abierta del Meta-analisis de Generalizacion de la Fiabilidad
# (REGEMA) y Valores de Referencia Meta-Analiticos del CBI-19 en Espanol (v1.5)
# BIVEC Open Lab · Licencia CC BY 4.0 Internacional · https://somosbivec.com
# ==============================================================================
# Requisitos: install.packages(c("metafor", "readr", "dplyr"))

suppressPackageStartupMessages({
  library(metafor)
  library(readr)
  library(dplyr)
})

# 1. Cargar tabla maestra verificada (22 informes / 21 cohortes unicas)
#    Incluye columnas explicitas n_pb, n_wb, n_cb sin hardcodear overrides.
csv_path <- "BIVEC_CBI19_MetaAnalisis_REGEMA_ES_v1.5.csv"
dat <- read_csv(csv_path, na = c("NA", ""), show_col_types = FALSE)

# 2. REGEMA: Transformacion de Bonett (2002, Ec. 5):
#      yi = -ln(1 - alpha_i)  (monotonica creciente; misma estimacion REML que ln(1 - alpha_i))
#      vi = 2 * J / ((J - 1) * (n_i - 2))
#    Modelo de efectos aleatorios REML + ajuste conservador de Knapp-Hartung con piso >= 1
#    (test = "adhoc" en metafor, equivalente a max(1, q_hk) en Python/BIVEC-WP-04).
run_regema <- function(df, col_alpha, col_n, J, label = "Subescala") {
  sub <- df %>% filter(!is.na(.data[[col_alpha]]), !is.na(.data[[col_n]]))
  n_vec <- as.numeric(sub[[col_n]])
  a_vec <- as.numeric(sub[[col_alpha]])

  # Formula exacta de Bonett (2002) Ec. 5 (identica al motor Python de BIVEC-WP-04)
  yi <- -log(1 - a_vec)
  vi <- (2 * J) / ((J - 1) * (n_vec - 2))

  fit <- rma(yi = yi, vi = vi, method = "REML", test = "adhoc")
  pred <- predict(fit, transf = transf.iabt)

  cat(sprintf("\n=== REGEMA %s (J = %d, k = %d, N = %d) ===\n", label, J, fit$k, sum(n_vec)))
  cat(sprintf("  alpha combinado = %.3f | IC 95%% (KH adhoc) [%.3f; %.3f] | IP 95%% [%.3f; %.3f]\n",
              pred$pred, pred$ci.lb, pred$ci.ub, pred$pi.lb, pred$pi.ub))
  cat(sprintf("  tau2 (Bonett) = %.4f | Q(%d) = %.2f (p = %.2e) | I2 = %.1f%%\n",
              fit$tau2, fit$k - 1, fit$QE, fit$QEp, fit$I2))

  # Sensibilidad Leave-One-Out (LOO)
  loo <- leave1out(fit, transf = transf.iabt)
  cat("  Leave-one-out (alpha combinado / I2):\n")
  for (i in seq_len(nrow(sub))) {
    cat(sprintf("    - Sin %-32s: alpha = %.3f | I2 = %.1f%%\n",
                sub$short[i], loo$estimate[i], loo$I2[i]))
  }
  invisible(fit)
}

fit_pb_a <- run_regema(dat, "a_pb", "n_pb", J = 6, label = "PB (Desgaste Personal)")
fit_wb_a <- run_regema(dat, "a_wb", "n_wb", J = 7, label = "WB (Desgaste Laboral)")
fit_cb_a <- run_regema(dat, "a_cb", "n_cb", J = 6, label = "CB (Desgaste con Clientes)")

# 3. Valores de referencia meta-analiticos (escala 0-100, REML + Knapp-Hartung adhoc >= 1)
#    ADVERTENCIA METODOLOGICA: Son valores de referencia sectoriales, NO baremos nacionales.
run_means <- function(df, col_m, col_sd, col_n, sub_tag = "PB", sector = NULL) {
  sub <- df %>% filter(!is.na(.data[[col_m]]), !is.na(.data[[col_sd]]), !is.na(.data[[col_n]]))
  if (!is.null(sector)) sub <- sub %>% filter(sector_group == sector)
  if (nrow(sub) < 2) return(invisible(NULL))

  n_vec <- as.numeric(sub[[col_n]])
  es <- escalc(measure = "MN", mi = sub[[col_m]], sdi = sub[[col_sd]], ni = n_vec)
  fit <- rma(yi = yi, vi = vi, data = es, method = "REML", test = "adhoc")
  pred <- predict(fit)
  tag <- ifelse(is.null(sector), "Global", sector)
  pi_str <- if (fit$k >= 3) sprintf("[%.1f; %.1f]", max(0, pred$pi.lb), min(100, pred$pi.ub)) else "ND (k < 3)"
  cat(sprintf("  [%s | %s] k=%d, N=%d | M = %.1f | IC95%% [%.1f; %.1f] | IP95%% %s | tau = %.1f | I2 = %.1f%%\n",
              tag, sub_tag, fit$k, sum(n_vec), pred$pred,
              max(0, pred$ci.lb), min(100, pred$ci.ub), pi_str, sqrt(fit$tau2), fit$I2))
  invisible(fit)
}

cat("\n=== VALORES DE REFERENCIA META-ANALITICOS (ESCALA 0-100) ===\n")
run_means(dat, "pb_m", "pb_sd", "n_pb", "PB")
run_means(dat, "wb_m", "wb_sd", "n_wb", "WB")
run_means(dat, "cb_m", "cb_sd", "n_cb", "CB")

cat("\n=== ESTRATIFICACION POR SECTOR OCUPACIONAL ===\n")
for (sec in c("Salud y Clínica", "Educación y Jóvenes", "Multisectorial / Servicios")) {
  run_means(dat, "pb_m", "pb_sd", "n_pb", "PB", sec)
  run_means(dat, "wb_m", "wb_sd", "n_wb", "WB", sec)
  run_means(dat, "cb_m", "cb_sd", "n_cb", "CB", sec)
}

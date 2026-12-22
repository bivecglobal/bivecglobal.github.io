# ==============================================================================
# BIVEC Open Lab: Protocolo de Validacion Psicometrica CBI-19 en R (lavaan)
# Manual Tecnico BIVEC-MT-04 v2.0 (https://somosbivec.com/burnout-laboral/)
# Licencia: CC BY 4.0 Internacional (citar Kristensen et al., 2005; Molinero
#           Ruiz et al., 2013; Rosseel, 2012; Green & Yang, 2009; Flora, 2020;
#           Wu & Estabrook, 2016; Svetina, Rutkowski & Rutkowski, 2020)
#
# Incluye:
#   1. Coercion numerica segura, deteccion global de escala (0..4 vs. 0..100)
#      e inversion semantica determinista de wb7 -> wb7_r
#   2. AFC ordinal WLSMV (parametrizacion theta) de 3 factores correlacionados
#   3. Analisis de sensibilidad CBI-19 (WB-7) vs. CBI-18 (WB-6 sin wb7_r)
#      (Nota metodologica: con 1 solo item positivo, un factor de metodo
#       ortogonal separado esta matematicamente subidentificado; por ello se
#       evalua carga lambda_wb7, R2 y sensibilidad WB-6 vs. WB-7.)
#   4. Fiabilidad compuesta ordinal: Omega de McDonald (compRelSEM, ord.scale)
#   5. Invarianza factorial multigrupo ordinal con identificacion exacta de
#      Wu & Estabrook (2016) / Svetina et al. (2020) via semTools::measEq.syntax
# ==============================================================================

suppressPackageStartupMessages({
  library(lavaan)
  library(semTools)
})

# ------------------------------------------------------------------------------
# 0. Carga de base de datos (columnas pb1..pb6, wb1..wb7, cb1..cb6 en 0..4 o 0..100)
# ------------------------------------------------------------------------------
# df <- read.csv("tu_base_cbi19.csv", stringsAsFactors = FALSE)

run_bivec_cbi19_cfa <- function(df, group_var = NULL, include_cb = TRUE) {
  pb_ids <- paste0("pb", 1:6)
  wb_dir <- paste0("wb", 1:6)
  cb_ids <- paste0("cb", 1:6)
  raw_items <- if (include_cb) c(pb_ids, wb_dir, "wb7", cb_ids) else c(pb_ids, wb_dir, "wb7")

  stopifnot(all(raw_items %in% names(df)))

  # Coercion numerica segura antes de detectar escala (evita fallos con columnas texto)
  for (col in raw_items) {
    df[[col]] <- suppressWarnings(as.numeric(df[[col]]))
  }

  # Deteccion global de metrica (0..100 vs. 0..4) sobre TODOS los items, no solo wb7
  all_vals <- unlist(df[raw_items], use.names = FALSE)
  max_global <- suppressWarnings(max(all_vals, na.rm = TRUE))
  is_scale_100 <- is.finite(max_global) && max_global > 4

  # Inversion semantica obligatoria del unico item positivo (wb7 -> wb7_r)
  if (is_scale_100) {
    df$wb7_r <- ifelse(is.na(df$wb7), NA_real_, 100 - df$wb7)
    cat_levels <- c(0, 25, 50, 75, 100)
  } else {
    df$wb7_r <- ifelse(is.na(df$wb7), NA_real_, 4 - df$wb7)
    cat_levels <- 0:4
  }

  items_19 <- if (include_cb) c(pb_ids, wb_dir, "wb7_r", cb_ids) else c(pb_ids, wb_dir, "wb7_r")
  items_18 <- setdiff(items_19, "wb7_r")

  # Conversion ordenada con niveles explicitos y verificacion de categorias vacias
  df[items_19] <- lapply(df[items_19], function(x) factor(x, levels = cat_levels, ordered = TRUE))

  # ----------------------------------------------------------------------------
  # Modelo 1: Estructura trifactorial canonica CBI-19 (Kristensen et al., 2005)
  # ----------------------------------------------------------------------------
  mod_19 <- if (include_cb) {
    "
    PB =~ pb1 + pb2 + pb3 + pb4 + pb5 + pb6
    WB =~ wb1 + wb2 + wb3 + wb4 + wb5 + wb6 + wb7_r
    CB =~ cb1 + cb2 + cb3 + cb4 + cb5 + cb6
    "
  } else {
    "
    PB =~ pb1 + pb2 + pb3 + pb4 + pb5 + pb6
    WB =~ wb1 + wb2 + wb3 + wb4 + wb5 + wb6 + wb7_r
    "
  }

  fit_19 <- cfa(
    model            = mod_19,
    data             = df,
    ordered          = items_19,
    estimator        = "WLSMV",
    parameterization = "theta",
    std.lv           = TRUE
  )

  # ----------------------------------------------------------------------------
  # Modelo 2: Analisis de sensibilidad CBI-18 (WB-6 excluyendo wb7_r)
  # Documentado por Amaya-Arias (2026), Thrush et al. (2021) y Sestili et al. (2018)
  # ----------------------------------------------------------------------------
  mod_18 <- if (include_cb) {
    "
    PB =~ pb1 + pb2 + pb3 + pb4 + pb5 + pb6
    WB =~ wb1 + wb2 + wb3 + wb4 + wb5 + wb6
    CB =~ cb1 + cb2 + cb3 + cb4 + cb5 + cb6
    "
  } else {
    "
    PB =~ pb1 + pb2 + pb3 + pb4 + pb5 + pb6
    WB =~ wb1 + wb2 + wb3 + wb4 + wb5 + wb6
    "
  }

  fit_18 <- cfa(
    model            = mod_18,
    data             = df,
    ordered          = items_18,
    estimator        = "WLSMV",
    parameterization = "theta",
    std.lv           = TRUE
  )

  fit_idx <- c(
    "chisq.scaled", "df.scaled", "pvalue.scaled",
    "cfi.scaled", "tli.scaled", "rmsea.scaled",
    "rmsea.ci.lower.scaled", "rmsea.ci.upper.scaled", "srmr"
  )

  # Fiabilidad compuesta ordinal: Omega de McDonald (Green & Yang, 2009; Flora, 2020)
  # ord.scale = TRUE: fiabilidad en la escala ordinal observada (recomendado para sumas/medias)
  # ord.scale = FALSE: fiabilidad en la variable latente continua subyacente (policorica)
  omega_19_obs <- compRelSEM(fit_19, tau.eq = FALSE, ord.scale = TRUE)
  omega_19_lat <- compRelSEM(fit_19, tau.eq = FALSE, ord.scale = FALSE)
  omega_18_obs <- compRelSEM(fit_18, tau.eq = FALSE, ord.scale = TRUE)

  wb7_diag <- subset(standardizedSolution(fit_19), rhs == "wb7_r" | lhs == "wb7_r")

  out <- list(
    scale_detected  = if (is_scale_100) "0-100" else "0-4",
    fit_cbi19       = fitMeasures(fit_19, fit_idx),
    fit_cbi18_wb6   = fitMeasures(fit_18, fit_idx),
    omega_cbi19_obs = omega_19_obs,
    omega_cbi19_lat = omega_19_lat,
    omega_cbi18_obs = omega_18_obs,
    wb7_loading     = wb7_diag,
    top_modindices  = head(modindices(fit_19, sort. = TRUE), 10)
  )

  # ----------------------------------------------------------------------------
  # Invarianza factorial multigrupo ordinal (Wu & Estabrook, 2016; Svetina et al., 2020)
  # Uso obligatorio de semTools::measEq.syntax para liberar correctamente varianzas
  # residuales (theta) e interceptos latentes en Grupos 2+ al igualar umbrales.
  # ----------------------------------------------------------------------------
  if (!is.null(group_var) && group_var %in% names(df)) {
    df_g <- df[!is.na(df[[group_var]]), , drop = FALSE]
    grps <- unique(df_g[[group_var]])

    # Alerta explicita si algun grupo carece de categorias observadas en un item
    empty_cats <- character(0)
    for (it in items_19) {
      counts_per_g <- tapply(df_g[[it]], df_g[[group_var]], function(x) length(unique(na.omit(x))))
      if (length(unique(counts_per_g)) > 1) empty_cats <- c(empty_cats, it)
    }
    if (length(empty_cats) > 0) {
      warning(sprintf(
        "Categorias observadas desiguales entre grupos en: %s. Revisar colapso de categorias extremas antes de invarianza de umbrales (Svetina et al., 2020).",
        paste(empty_cats, collapse = ", ")
      ))
    }

    syn_cfg <- measEq.syntax(
      configural.model = mod_19,
      data             = df_g,
      ordered          = items_19,
      parameterization = "theta",
      ID.fac           = "std.lv",
      ID.cat           = "Wu.Estabrook.2016",
      group            = group_var,
      group.equal      = "configural"
    )
    syn_thr <- measEq.syntax(
      configural.model = mod_19,
      data             = df_g,
      ordered          = items_19,
      parameterization = "theta",
      ID.fac           = "std.lv",
      ID.cat           = "Wu.Estabrook.2016",
      group            = group_var,
      group.equal      = c("thresholds")
    )
    syn_met <- measEq.syntax(
      configural.model = mod_19,
      data             = df_g,
      ordered          = items_19,
      parameterization = "theta",
      ID.fac           = "std.lv",
      ID.cat           = "Wu.Estabrook.2016",
      group            = group_var,
      group.equal      = c("thresholds", "loadings")
    )

    fit_cfg <- cfa(as.character(syn_cfg), data = df_g, ordered = items_19, group = group_var,
                   estimator = "WLSMV", parameterization = "theta")
    fit_thr <- cfa(as.character(syn_thr), data = df_g, ordered = items_19, group = group_var,
                   estimator = "WLSMV", parameterization = "theta")
    fit_met <- cfa(as.character(syn_met), data = df_g, ordered = items_19, group = group_var,
                   estimator = "WLSMV", parameterization = "theta")

    out$invariance_lrt <- lavTestLRT(fit_cfg, fit_thr, fit_met)
    out$invariance_fit <- rbind(
      configural = fitMeasures(fit_cfg, c("cfi.scaled", "tli.scaled", "rmsea.scaled", "srmr")),
      thresholds = fitMeasures(fit_thr, c("cfi.scaled", "tli.scaled", "rmsea.scaled", "srmr")),
      metric     = fitMeasures(fit_met, c("cfi.scaled", "tli.scaled", "rmsea.scaled", "srmr"))
    )
  }

  return(out)
}

# Ejemplo de uso:
# res <- run_bivec_cbi19_cfa(df, group_var = "registro", include_cb = TRUE)
# print(res$fit_cbi19)
# print(res$fit_cbi18_wb6)
# print(res$omega_cbi19_obs)
# print(res$invariance_fit)

/**
 * CarelessAudit Multilingual Browser UI Controller (ES / EN / PT-BR)
 * 100% Local Client-Side (Zero Network Calls, connect-src 'none' verified).
 */

import { buildApa7SensitivityDocx } from './docx-report.js?v=20261229v394';

const REASON_LABELS = {
  fr: {
    LongString: 'Même option répétée à la suite', Low_IRV: 'Réponses presque identiques (sans variation)', LazR_Pattern: 'Motif mécanique (1-2-3 ou zigzag)', Late_Fatigue: 'Fatigue en fin de questionnaire', Low_RPR: 'Réponses qui se contredisent', Low_PsychSyn: 'Contradiction entre questions proches', PsychAnt_Fail: 'Contradiction entre questions opposées', Mahalanobis_D2: 'Combinaison de réponses très atypique', Speeder_RT: 'Réponse trop rapide', LLM_Wrapper: 'Texte avec une phrase typique d\'IA', Exact_DupText: 'Commentaire répété à l\'identique', Near_DupText: 'Commentaire presque copié d\'une autre ligne', Exact_Duplicate_Row: 'Envoi en double (double clic)'
  },
  es: {
    LongString: 'Misma opción repetida en fila',
    Low_IRV: 'Respuestas casi idénticas (sin variación)',
    LazR_Pattern: 'Patrón mecánico (1-2-3 o zig-zag)',
    Late_Fatigue: 'Agotamiento al final de la encuesta',
    Low_RPR: 'Respuestas contradictorias entre sí',
    Low_PsychSyn: 'Contradicción en preguntas similares',
    PsychAnt_Fail: 'Contradicción en preguntas opuestas',
    Mahalanobis_D2: 'Combinación de respuestas muy atípica',
    Speeder_RT: 'Respondió demasiado rápido',
    LLM_Wrapper: 'Texto con frase típica de IA pegada',
    Exact_DupText: 'Comentario repetido exactamente igual',
    Near_DupText: 'Comentario casi copiado de otra fila',
    Exact_Duplicate_Row: 'Envío duplicado exacto (doble clic)'
  },
  pt: {
    LongString: 'Mesma opção repetida em sequência',
    Low_IRV: 'Respostas quase idênticas (sem variação)',
    LazR_Pattern: 'Padrão mecânico (1-2-3 ou zigue-zague)',
    Late_Fatigue: 'Fadiga no final do questionário',
    Low_RPR: 'Respostas contraditórias entre si',
    Low_PsychSyn: 'Contradição em perguntas semelhantes',
    PsychAnt_Fail: 'Contradição em perguntas opostas',
    Mahalanobis_D2: 'Combinação de respostas muito atípica',
    Speeder_RT: 'Respondeu rápido demais',
    LLM_Wrapper: 'Texto com frase típica de IA colada',
    Exact_DupText: 'Comentário duplicado exatamente igual',
    Near_DupText: 'Comentário quase idêntico a outra linha',
    Exact_Duplicate_Row: 'Envio duplicado exato (clique duplo)'
  },
  en: {
    LongString: 'Same answer repeated in a row',
    Low_IRV: 'Near-identical answers (flat)',
    LazR_Pattern: 'Repeating pattern (1-2-3 / zig-zag)',
    Late_Fatigue: 'Late-survey fatigue collapse',
    Low_RPR: 'Contradictory answers',
    Low_PsychSyn: 'Inconsistent on similar items',
    PsychAnt_Fail: 'Contradiction on opposite items',
    Mahalanobis_D2: 'Unusual answer combination',
    Speeder_RT: 'Completed too fast',
    LLM_Wrapper: 'Pasted AI reply wrapper',
    Exact_DupText: 'Exact copied comment',
    Near_DupText: 'Near-duplicate comment',
    Exact_Duplicate_Row: 'Exact duplicate submission'
  }
};

const I18N = {
  fr: {
    steps: ['1. Déposer le fichier', '2. Vérification', '3. Résultats et téléchargement'],
    dropTitle: 'Déposez ici votre enquête Excel (.xlsx) ou CSV',
    dropSub: 'Fonctionne avec Google Forms, Excel, Qualtrics, Microsoft Forms, REDCap, KoBo et LimeSurvey.',
    dropBtn: 'Choisir un fichier sur mon appareil',
    dropFormats: 'Formats : .xlsx, .csv, .tsv · Sans compte · Jusqu\'à 50 000 lignes dans votre navigateur',
    lockText: 'Privé : votre fichier ne quitte jamais votre appareil · 0 octet envoyé · tout se passe dans votre navigateur',
    demoPrompt: 'Vous voulez essayer avant d\'ouvrir votre enquête ?',
    demoBtn: 'Essayer avec une enquête d\'exemple de 300 lignes',
    mobTitle: 'Votre fichier Excel est sur votre ordinateur ?',
    mobSub: 'Regardez l\'exemple ici ou envoyez-vous ce lien pour l\'ouvrir sur l\'ordinateur.',
    mobWa: 'M\'envoyer le lien par WhatsApp',
    mobCopy: 'Copier le lien',
    waText: 'À ouvrir sur l\'ordinateur pour convertir le texte Likert de Google Forms en chiffres et nettoyer l\'enquête, sans rien envoyer : ',
    parsing: 'Lecture du fichier dans votre navigateur...',
    auditing: 'Contrôle des réponses et calcul de la fidélité...',
    newFile: 'Ouvrir un autre fichier',
    editColsBtn: 'Ajuster les colonnes et items inversés',
    sheetLabel: 'Feuille Excel :',
    customTitle: 'Des questions utilisent une échelle de texte personnalisée',
    customSub: 'Classez les options de la plus basse (1) à la plus haute pour les convertir automatiquement :',
    invertOrder: 'Inverser l\'ordre',
    startZero: 'Commencer à 0 (ex. : 0 à 3)',
    ignoreCustom: 'Ignorer ces colonnes (pas une échelle)',
    applyCustom: 'Appliquer l\'échelle et analyser',
    mixedTitle: 'Votre fichier mélange des échelles de longueurs différentes',
    mixedSub: 'Pour ne pas fausser l\'alpha, l\'oméga ni les cas atypiques, choisissez comment les analyser :',
    mixedSplit: 'Séparer en blocs selon le nombre d\'options (recommandé)',
    mixedTogether: 'Analyser tous les items ensemble',
    mixedContinue: 'Analyser avec ce réglage',
    noItemsTitle: 'Aucune colonne numérique ou Likert trouvée sur cette feuille',
    noItemsSub: 'Si votre classeur a plusieurs onglets, changez de feuille ci-dessus ou choisissez les colonnes à la main.',
    kpiValid: 'Réponses valides',
    kpiReview: 'À vérifier',
    kpiRel: 'Fidélité après nettoyage',
    kpiConv: 'Conversion prête',
    kpiScaleNum: 'Nombres vérifiés',
    kpiTextToNum: 'Texte → nombres',
    kpiTimeOk: 'Durée vérifiée',
    relStable: 'Stable',
    relImproved: 'Améliorée',
    relShifted: 'A changé : présentez les deux',
    tiers: {
      lenient: { label: 'Léger', desc: 'Léger : signale seulement les anomalies évidentes (tout pareil ou texte copié à l\'identique).' },
      moderate: { label: 'Recommandé', desc: 'Recommandé : signale une ligne seulement si au moins 2 signaux indépendants concordent ou si tout est identique.' },
      strict: { label: 'Strict', desc: 'Strict : signale toute ligne avec au moins 1 indicateur (utile pour l\'analyse de sensibilité).' }
    },
    dlXlsx: 'Télécharger l\'Excel numérique propre (.xlsx)',
    dlXlsxHint: 'Prêt pour SPSS, Jamovi, JASP et Excel · 5 feuilles : données propres, original marqué, avant et après, dictionnaire et métadonnées.',
    dlApa: 'Copier le paragraphe APA 7',
    dlWord: 'Tableau Word APA 7 (.docx)',
    dlCsv: 'CSV numérique propre (SPSS/R)',
    optShorten: 'Raccourcir les longs en-têtes (Q1, Q2...) et garder les questions dans le dictionnaire',
    optRevAppend: 'Ajouter les colonnes inversées (_rev) et les moyennes par échelle',
    optRecodeOnly: 'Convertir seulement le texte en nombres (garder toutes les lignes)',
    optExcludePii: 'Anonymiser : exclure les colonnes d\'e-mail à l\'export (recommandé)',
    unrevTitle: 'Des items négatifs ne semblent pas inversés',
    unrevSub: 'Ces items sont corrélés négativement avec le reste de l\'échelle. S\'ils sont formulés à l\'envers, les inverser corrige l\'alpha et l\'oméga et évite de fausses alertes.',
    unrevBtn: 'Inverser ces items et recalculer',
    unrevDismiss: 'Ils ne sont pas inversés',
    nameRevHint: 'D\'après leur nom, ces colonnes semblent inversées :',
    nameRevBtn: 'Marquer comme inversées',
    shortScaleTitle: 'Échelle courte : contrôle prudent activé',
    shortScaleSub: 'Les indicateurs statistiques sont moins fiables avec moins de 12 items. Le moteur évite les fausses alertes ; ajoutez la durée ou des questions de contrôle si vous en avez.',
    smallNTitle: 'Petit échantillon (N < 30) :',
    smallNSub: 'Les indicateurs sont exploratoires ; il faut au moins 30 réponses pour un réglage stable.',
    dupTitle: 'Envois en double détectés (double clic possible)',
    dupToggle: 'Exclure les doublons exacts de l\'Excel propre (garder le premier envoi)',
    attrWarnTitle: 'Équilibre des groupes :',
    attrWarnSub: 'Un groupe a perdu bien plus de réponses que les autres. Présentez les résultats bruts et nettoyés.',
    breakdownTitle: 'Quels signaux avons-nous trouvés ?',
    breakdownHint: 'Nombre d\'alertes par type dans l\'échantillon. En mode Recommandé, une ligne n\'est à vérifier que si au moins 2 signaux indépendants concordent (ou si tout est identique).',
    breakdownEmpty: 'Aucune anomalie à ce niveau.',
    inspectorTitle: 'Vérification ligne par ligne (vous décidez)',
    filterFlagged: 'Signalées',
    filterAll: 'Toutes les lignes',
    thRow: 'Ligne Excel', thStatus: 'État', thReasons: 'Raisons en clair', thSample: 'Premières réponses', thAction: 'Décision',
    stValid: 'Valide', stReview: 'À vérifier',
    btnKeep: 'Garder comme valide', btnExclude: 'Exclure',
    sensTitle: 'Tableau de sensibilité avant et après',
    thScale: 'Échelle', thN: 'N', thMean: 'Moyenne (ET)', thAlpha: 'Alpha (α)', thOmega: 'Oméga (ω)', thImpact: 'Effet',
    apaTableNote: 'Note. Statistiques descriptives et cohérence interne avant et après le contrôle multi-indicateurs (Ward et Meade, 2023).',
    bootBtn: 'Calculer les IC à 95 % par bootstrap (1 000 rééchantillonnages)',
    bootRunning: '1 000 rééchantillonnages en cours...',
    proseTitle: 'Paragraphe de méthode prêt à coller',
    tabs: { apa7: 'APA 7', osf: 'Préenregistrement OSF', bibtex: 'BibTeX', ris: 'RIS (Zotero/EndNote)' },
    copyText: 'Copier le texte',
    copied: '✓ Copié',
    techSummary: 'Détails de méthode et reproductibilité (évaluateurs, R et science ouverte)',
    techStrat: 'Activer le réglage par groupe ou culture (protège les styles de réponse extrêmes)',
    techRand: 'L\'ordre des items était aléatoire (désactive ligne droite et Markov)',
    techExp: 'La colonne de groupe est un bras expérimental aléatoire (désactive le réglage par bras)',
    techUnipolar: 'Protéger les réponses tout « Jamais » ou 0 (idéal pour les échelles cliniques et de travail)',
    dlR: 'Script R reproductible (.R)',
    dlJson: 'Manifeste d\'audit JSON (SHA-256)',
    dlRawCsv: 'CSV technique complet',
    colsTitle: 'Colonnes actives et items inversés',
    colsTip: 'Vous avez une question de contrôle ? Décochez-la ici pour ne pas fausser la fidélité.',
    colsApply: 'Appliquer et recalculer',
    attHint: 'Question de contrôle ?',
    typosChip: 'faute(s) de frappe corrigée(s) avec prudence',
    typosBtn: 'Voir / annuler',
    typosUndo: 'Laisser vide',
    lblRows: 'lignes',
    lblItems: 'items',
    lblItemsShort: 'items',
    lblOf: 'sur',
    thCol: 'Colonne',
    thType: 'Type',
    thRev: '⇄ Inverser',
    btnRevYes: '⇄ Oui',
    btnRevNo: 'Normal',
    lblTextSuffix: 'texte',
    thRawTxt: 'Texte d\'origine',
    thMappedTxt: 'Converti en',
    thActTxt: 'Action',
    chipPreamble: 'ligne(s) de titre ignorée(s)',
    chipQualtrics: 'en-têtes Qualtrics retirés',
    chipSummary: 'ligne(s) Total/Moyenne ignorée(s)',
    chipPreview: 'ligne(s) d\'essai ou incomplètes ignorée(s)',
    chipSentinel: 'codes manquants (-99/NA) nettoyés',
    fileXlsxSuffix: 'BIVEC_Base_propre.xlsx',
    fileCsvSuffix: 'BIVEC_SPSS_Numerique.csv',
    fileDocxSuffix: 'BIVEC_Tableau_APA7.docx',
    guardrail: 'Usage analytique : les alertes servent à l\'analyse de sensibilité. Ne les utilisez pas pour refuser une rémunération Prolific sans question de contrôle prévue, ni pour retirer des salariés en bonne santé d\'un rapport. Les mesures Likert ne repèrent pas de façon fiable une IA qui joue un personnage cohérent (Westwood, 2025).',
    errXls: 'Ancien fichier .xls détecté. Ouvrez-le dans Excel, choisissez Fichier → Enregistrer sous → Classeur Excel (.xlsx) ou CSV, puis déposez-le ici.',
    errGeneric: 'Impossible de lire ce fichier. Vérifiez qu\'il s\'agit d\'un .xlsx, .csv ou .tsv valide avec des en-têtes de colonnes.',
    buckets: {
      flat: 'Même option répétée / tout pareil',
      pattern: 'Motif répété (1-2-3 / zigzag)',
      fatigue: 'Fatigue en fin d\'enquête',
      inconsistent: 'Réponses contradictoires',
      outlier: 'Combinaison de réponses atypique',
      speeder: 'Réponse trop rapide',
      text: 'Texte copié ou réponse d\'IA collée',
      exactDup: 'Envoi en double exact'
    }
  },
  es: {
    steps: ['1. Sube tu archivo', '2. Diagnóstico', '3. Resultados y descarga'],
    dropTitle: 'Arrastra aquí tu Excel (.xlsx) o CSV de encuesta',
    dropSub: 'Funciona con Google Forms, Excel, Qualtrics, Microsoft Forms, REDCap, KoBo y LimeSurvey.',
    dropBtn: 'Elegir archivo desde mi equipo',
    dropFormats: 'Formatos: .xlsx, .csv, .tsv · Sin límite artificial · Hasta 50 000 filas en tu navegador',
    lockText: '100 % privado en tu navegador: tu archivo nunca sale de tu equipo · Apto IRB / CEISH / LOPDP / GDPR',
    demoPrompt: '¿Quieres probar antes de subir tu encuesta?',
    demoBtn: 'Probar con encuesta de ejemplo (300 respuestas)',
    mobTitle: '¿Tu archivo Excel está en tu computadora?',
    mobSub: 'Prueba cómo funciona aquí en tu celular o envíate el enlace por WhatsApp para abrirlo en tu PC.',
    mobWa: 'Enviarme este enlace por WhatsApp',
    mobCopy: 'Copiar enlace',
    waText: 'Abrir en mi PC para pasar Google Forms a números y limpiar encuestas Excel gratis (100 % privado): ',
    parsing: 'Leyendo archivo localmente en tu navegador...',
    auditing: 'Analizando respuestas y fiabilidad...',
    newFile: 'Cargar otro archivo',
    editColsBtn: 'Ajustar columnas e ítems inversos',
    sheetLabel: 'Hoja de Excel:',
    customTitle: 'Encontramos preguntas con una escala propia',
    customSub: 'Ordénalas de menor (1) a mayor para convertirlas automáticamente a números:',
    invertOrder: 'Invertir orden',
    startZero: 'Empezar en 0 (ej. 0 a 3)',
    ignoreCustom: 'Ignorar estas columnas (no son escala Likert)',
    applyCustom: 'Aplicar escala y analizar encuesta',
    mixedTitle: 'Tu archivo mezcla distintos tipos de escala',
    mixedSub: 'Para no distorsionar el Alfa/Omega ni la detección, elige cómo analizarlas:',
    mixedSplit: 'Separar automáticamente en bloques por tamaño de escala (Recomendado)',
    mixedTogether: 'Analizar todas las preguntas juntas en un solo bloque',
    mixedContinue: 'Analizar con esta configuración',
    noItemsTitle: 'No encontramos columnas de encuesta numéricas o Likert en esta hoja',
    noItemsSub: 'Si tu archivo tiene varias pestañas, selecciona otra hoja arriba o marca manualmente qué columnas deseas analizar.',
    kpiValid: 'Respuestas válidas',
    kpiReview: 'Para revisar',
    kpiRel: 'Fiabilidad limpia',
    kpiConv: 'Conversión lista',
    kpiScaleNum: 'Numérico validado',
    kpiTextToNum: 'Texto → números',
    kpiTimeOk: 'Tiempo analizado',
    relStable: 'Estable',
    relImproved: 'Mejoró',
    relShifted: 'Cambió: reporta ambos',
    tiers: {
      lenient: { label: 'Suave', desc: 'Suave: marca solo los casos más evidentes (repetición total o texto copiado).' },
      moderate: { label: 'Recomendado', desc: 'Recomendado: marca una fila solo cuando coincide en 2 o más señales independientes o repite siempre la misma opción.' },
      strict: { label: 'Estricto', desc: 'Estricto: marca cualquier fila con al menos 1 señal individual (útil para revisar sensibilidad).' }
    },
    dlXlsx: 'Descargar Excel limpio y numérico (.xlsx)',
    dlXlsxHint: 'Listo para SPSS, Jamovi, JASP y Excel · 5 hojas: Base limpia en números, Original marcado, Antes vs. Después, Libro de códigos y Metadatos.',
    dlApa: 'Copiar párrafo APA 7',
    dlWord: 'Tabla Word APA 7 (.docx)',
    dlCsv: 'CSV numérico SPSS/Jamovi',
    optShorten: 'Acortar encabezados largos (P1, P2...) y guardar preguntas completas en Libro de códigos',
    optRevAppend: 'Agregar columnas invertidas (_rev) y puntajes por escala',
    optRecodeOnly: 'Solo convertir texto a números (conservar todas las filas sin excluir)',
    optExcludePii: 'Anonimizar: excluir correos electrónicos al exportar (recomendado)',
    unrevTitle: 'Posibles preguntas redactadas al revés sin invertir',
    unrevSub: 'Estas preguntas se comportan en sentido opuesto al resto de tu escala. Si están redactadas de forma negativa, invertirlas corregirá tu Alfa/Omega.',
    unrevBtn: 'Invertir estas preguntas y recalcular',
    unrevDismiss: 'No son inversas',
    nameRevHint: 'Por su nombre parecen ítems inversos:',
    nameRevBtn: 'Marcar como inversas',
    shortScaleTitle: 'Encuesta corta: criterio conservador activo',
    shortScaleSub: 'Con menos de 12 preguntas Likert los indicadores post-hoc pierden sensibilidad. El sistema evita falsos positivos; complementa con tiempo de respuesta o preguntas de control si dispones de ellas.',
    smallNTitle: 'Muestra pequeña (N < 30):',
    smallNSub: 'Los indicadores son orientativos; para calibración estable se recomiendan al menos 30 participantes.',
    dupTitle: 'Detectamos envíos duplicados exactos (posible doble clic al enviar)',
    dupToggle: 'Excluir las filas repetidas exactas del Excel limpio (conservar solo el primer envío)',
    attrWarnTitle: 'Aviso de balance entre grupos:',
    attrWarnSub: 'Un grupo perdió proporcionalmente más respuestas que otro. Reporta los resultados con y sin exclusiones en tu tesis o artículo.',
    breakdownTitle: '¿Qué señales encontramos?',
    breakdownHint: 'Conteo de alertas individuales en toda la muestra. En modo Recomendado, una fila solo se marca para revisar si acumula 2 o más señales distintas (o repite siempre la misma opción).',
    breakdownEmpty: 'No se detectaron alertas con el nivel actual.',
    inspectorTitle: 'Revisión fila por fila (decisión humana)',
    filterFlagged: 'Para revisar',
    filterAll: 'Todas',
    thRow: 'Fila Excel', thStatus: 'Estado', thReasons: 'Motivos (lenguaje claro)', thSample: 'Primeras respuestas', thAction: 'Decisión',
    stValid: 'Válida', stReview: 'Revisar',
    btnKeep: 'Incluir como válida', btnExclude: 'Excluir',
    sensTitle: 'Comparativa Antes vs. Después de limpiar',
    thScale: 'Escala', thN: 'N', thMean: 'Media (DE)', thAlpha: 'Alfa (α)', thOmega: 'Omega (ω)', thImpact: 'Impacto',
    apaTableNote: 'Nota. Comparación de estadísticos descriptivos y consistencia interna entre la muestra bruta y la depurada mediante criterios convergentes multi-indicador (Ward y Meade, 2023).',
    bootBtn: 'Calcular IC 95 % con Bootstrap (1 000 remuestras)',
    bootRunning: 'Calculando 1 000 remuestras...',
    proseTitle: 'Párrafo listo para tu tesis o artículo',
    tabs: { apa7: 'APA 7', osf: 'Prerregistro OSF', bibtex: 'BibTeX', ris: 'RIS (Zotero/Mendeley)' },
    copyText: 'Copiar texto',
    copied: '✓ Copiado',
    techSummary: 'Detalles metodológicos y reproducibilidad (para revisores, R y ciencia abierta)',
    techStrat: 'Activar ajuste justo por país o grupo (evita sesgo por estilos de respuesta extremos)',
    techRand: 'El orden de las preguntas fue aleatorizado por participante (desactiva rachas consecutivas)',
    techExp: 'La columna de grupo es un brazo experimental aleatorizado (no calibrar por separado)',
    techUnipolar: 'Proteger respuestas sin síntomas (todo "Nunca" o "0" se mantiene válido; ideal para clínica, burnout, NOM-035 y MDT-58)',
    dlR: 'Script reproducible R (.R)',
    dlJson: 'Manifiesto JSON (SHA-256)',
    dlRawCsv: 'CSV técnico completo',
    colsTitle: 'Columnas activas e ítems inversos',
    colsTip: 'Si tienes una pregunta trampa o de control de atención, desmárcala aquí para que no altere tu Alfa/Omega.',
    colsApply: 'Aplicar cambios y recalcular',
    attHint: '¿Control de atención?',
    typosChip: 'errata(s) corregida(s) con seguridad',
    typosBtn: 'Revisar / deshacer',
    typosUndo: 'Dejar vacío',
    lblRows: 'filas',
    lblItems: 'preguntas',
    lblItemsShort: 'ít.',
    lblOf: 'de',
    thCol: 'Columna',
    thType: 'Tipo',
    thRev: '⇄ Inverso',
    btnRevYes: '⇄ Sí',
    btnRevNo: 'Normal',
    lblTextSuffix: 'texto',
    thRawTxt: 'Texto original',
    thMappedTxt: 'Interpretado como',
    thActTxt: 'Acción',
    chipPreamble: 'fila(s) de título omitidas',
    chipQualtrics: 'encabezados Qualtrics omitidos',
    chipSummary: 'fila(s) Total/Promedio ignoradas',
    chipPreview: 'pruebas/incompletas omitidas',
    chipSentinel: 'códigos faltantes (-99/NA) limpiados',
    fileXlsxSuffix: 'BIVEC_Limpio_Numerico.xlsx',
    fileCsvSuffix: 'BIVEC_SPSS_Numerico.csv',
    fileDocxSuffix: 'BIVEC_Tabla_APA7.docx',
    guardrail: 'Uso exclusivamente analítico: estas señales ayudan a revisar sensibilidad estadística y calidad de datos. No deben usarse para rechazar pagos en Prolific sin controles preaprobados ni para eliminar trabajadores sanos en reportes legales (NOM-035, MDT-58). Tampoco detectan agentes IA coherentes.',
    errXls: 'Archivo Excel antiguo (.xls). Ábrelo en Excel, elige Archivo → Guardar como → Libro de Excel (.xlsx) o CSV y vuelve a subirlo.',
    errGeneric: 'No pudimos leer este archivo. Verifica que sea un .xlsx, .csv o .tsv válido con encabezados en la primera fila.',
    buckets: {
      flat: 'Misma opción repetida / sin variación',
      pattern: 'Patrón mecánico (1-2-3 / zig-zag)',
      fatigue: 'Agotamiento al final de la encuesta',
      inconsistent: 'Respuestas contradictorias',
      outlier: 'Combinación muy atípica',
      speeder: 'Respondió demasiado rápido',
      text: 'Texto duplicado o pegado de IA',
      exactDup: 'Envío duplicado exacto (doble clic)'
    }
  },
  pt: {
    steps: ['1. Envie sua planilha', '2. Diagnóstico', '3. Resultados e download'],
    dropTitle: 'Arraste aqui sua planilha Excel (.xlsx) ou CSV do questionário',
    dropSub: 'Compatível com Google Forms, Excel, Qualtrics, Microsoft Forms, REDCap, KoBo e LimeSurvey.',
    dropBtn: 'Escolher arquivo do computador',
    dropFormats: 'Formatos: .xlsx, .csv, .tsv · Sem cadastro · Até 50 000 linhas no seu navegador',
    lockText: '100 % privado no navegador: seu arquivo nunca sai do computador · Apto CEP / CONEP / LGPD / GDPR',
    demoPrompt: 'Quer testar antes de enviar sua base?',
    demoBtn: 'Testar com questionário de exemplo (300 respostas)',
    mobTitle: 'Sua planilha Excel está no computador?',
    mobSub: 'Teste o exemplo aqui no celular ou envie o link para o seu WhatsApp para abrir no PC.',
    mobWa: 'Enviar este link para meu WhatsApp',
    mobCopy: 'Copiar link',
    waText: 'Abrir no PC para transformar Google Forms em números e fazer limpeza de dados grátis (100 % privado): ',
    parsing: 'Lendo planilha localmente no navegador...',
    auditing: 'Analisando respostas e consistência...',
    newFile: 'Carregar outro arquivo',
    editColsBtn: 'Ajustar colunas e itens invertidos',
    sheetLabel: 'Aba do Excel:',
    customTitle: 'Encontramos perguntas com escala própria',
    customSub: 'Ordene do menor (1) ao maior para converter automaticamente em números:',
    invertOrder: 'Inverter ordem',
    startZero: 'Começar em 0 (ex.: 0 a 3)',
    ignoreCustom: 'Ignorar estas colunas (não são Likert)',
    applyCustom: 'Aplicar escala e analisar questionário',
    mixedTitle: 'Sua planilha mistura escalas de tamanhos diferentes',
    mixedSub: 'Para não distorcer o Alfa/Ômega nem a triagem, escolha como analisar:',
    mixedSplit: 'Separar automaticamente em blocos por tamanho da escala (Recomendado)',
    mixedTogether: 'Analisar todas as perguntas juntas em um único bloco',
    mixedContinue: 'Analisar com esta configuração',
    noItemsTitle: 'Não encontramos colunas numéricas ou Likert nesta aba',
    noItemsSub: 'Se o Excel tiver várias abas, troque a aba acima ou selecione manualmente as colunas.',
    kpiValid: 'Respostas válidas',
    kpiReview: 'Para revisar',
    kpiRel: 'Fiabilidade limpa',
    kpiConv: 'Conversão pronta',
    kpiScaleNum: 'Numérico validado',
    kpiTextToNum: 'Texto → números',
    kpiTimeOk: 'Tempo analisado',
    relStable: 'Estável',
    relImproved: 'Melhorou',
    relShifted: 'Mudou: reporte ambos',
    tiers: {
      lenient: { label: 'Leve', desc: 'Leve: marca apenas os casos mais óbvios (repetição total ou texto duplicado).' },
      moderate: { label: 'Recomendado', desc: 'Recomendado: marca uma linha apenas quando coincide em 2 ou mais sinais independentes ou repete sempre a mesma opção.' },
      strict: { label: 'Rigoroso', desc: 'Rigoroso: marca qualquer linha com ao menos 1 sinal isolado (útil para análise de sensibilidade).' }
    },
    dlXlsx: 'Baixar Excel limpo e numérico (.xlsx)',
    dlXlsxHint: 'Pronto para SPSS, Jamovi, JASP e Excel · 5 abas: Base limpa em números, Original marcado, Antes vs. Depois, Livro de códigos e Metadados.',
    dlApa: 'Copiar texto ABNT / APA 7',
    dlWord: 'Tabela Word ABNT/APA (.docx)',
    dlCsv: 'CSV numérico SPSS/Jamovi',
    optShorten: 'Encurtar cabeçalhos longos (Q1, Q2...) e guardar perguntas completas no Livro de códigos',
    optRevAppend: 'Adicionar colunas invertidas (_rev) e médias por dimensão',
    optRecodeOnly: 'Apenas converter texto em números (manter todas as linhas sem excluir)',
    optExcludePii: 'Anonimizar: excluir colunas de e-mail ao exportar (recomendado)',
    unrevTitle: 'Possíveis questões negativas sem inversão',
    unrevSub: 'Estas perguntas variam em direção oposta ao restante da escala. Se forem redigidas negativamente, invertê-las corrigirá o Alfa/Ômega.',
    unrevBtn: 'Inverter estas questões e recalcular',
    unrevDismiss: 'Não são invertidas',
    nameRevHint: 'Pelo nome parecem itens invertidos:',
    nameRevBtn: 'Marcar como invertidos',
    shortScaleTitle: 'Questionário curto: critério conservador ativo',
    shortScaleSub: 'Com menos de 12 itens Likert os indicadores post-hoc perdem potência. O sistema evita falsos positivos; complemente com tempo ou perguntas de atenção.',
    smallNTitle: 'Amostra pequena (N < 30):',
    smallNSub: 'Os índices são orientativos; recomenda-se ao menos 30 participantes para calibração estável.',
    dupTitle: 'Detectamos envios duplicados exatos (possível clique duplo)',
    dupToggle: 'Excluir as linhas duplicadas exatas do Excel limpo (manter apenas o primeiro envio)',
    attrWarnTitle: 'Aviso de equilíbrio entre grupos:',
    attrWarnSub: 'Um grupo perdeu proporcionalmente mais respostas que outro. Reporte os resultados com e sem exclusões no TCC ou artigo.',
    breakdownTitle: 'Quais sinais encontramos?',
    breakdownHint: 'Contagem de alertas individuais na amostra. No modo Recomendado, uma linha só vai para revisão se acumular 2 ou mais sinais independentes (ou repetir sempre a mesma opção).',
    breakdownEmpty: 'Nenhum alerta encontrado com o critério atual.',
    inspectorTitle: 'Revisão linha por linha (decisão humana)',
    filterFlagged: 'Para revisar',
    filterAll: 'Todas',
    thRow: 'Linha Excel', thStatus: 'Status', thReasons: 'Motivos (linguagem clara)', thSample: 'Primeiras respostas', thAction: 'Decisão',
    stValid: 'Válida', stReview: 'Revisar',
    btnKeep: 'Incluir como válida', btnExclude: 'Excluir',
    sensTitle: 'Comparativo Antes vs. Depois da limpeza',
    thScale: 'Escala', thN: 'N', thMean: 'Média (DP)', thAlpha: 'Alfa (α)', thOmega: 'Ômega (ω)', thImpact: 'Impacto',
    apaTableNote: 'Nota. Estatísticas descritivas e consistência interna antes e depois da triagem convergente multi-indicador (Ward & Meade, 2023).',
    bootBtn: 'Calcular IC 95 % via Bootstrap (1 000 reamostras)',
    bootRunning: 'Calculando 1 000 reamostras...',
    proseTitle: 'Texto pronto para a Metodologia do TCC ou artigo',
    tabs: { abnt: 'ABNT (NBR 10520)', apa7: 'APA 7', osf: 'Pré-registro OSF', bibtex: 'BibTeX', ris: 'RIS' },
    copyText: 'Copiar texto',
    copied: '✓ Copiado',
    techSummary: 'Detalhes metodológicos e reprodutibilidade (revisores, R e ciência aberta)',
    techStrat: 'Ativar ajuste justo por grupo ou região (evita viés de estilos extremos)',
    techRand: 'Ordem das perguntas aleatorizada por participante (desativa sequências consecutivas)',
    techExp: 'A coluna de grupo é braço experimental aleatorizado (não calibrar separadamente)',
    techUnipolar: 'Proteger respostas sem sintomas (tudo "Nunca" ou "0" permanece válido)',
    dlR: 'Script reproduzível R (.R)',
    dlJson: 'Manifesto JSON (SHA-256)',
    dlRawCsv: 'CSV técnico completo',
    colsTitle: 'Colunas ativas e itens invertidos',
    colsTip: 'Se houver uma pergunta pegadinha ou de checagem de atenção, desmarque aqui para não distorcer o Alfa/Ômega.',
    colsApply: 'Aplicar alterações e recalcular',
    attHint: 'Checagem de atenção?',
    typosChip: 'erro(s) de digitação recuperado(s)',
    typosBtn: 'Revisar / desfazer',
    typosUndo: 'Deixar vazio',
    lblRows: 'linhas',
    lblItems: 'questões',
    lblItemsShort: 'it.',
    lblOf: 'de',
    thCol: 'Coluna',
    thType: 'Tipo',
    thRev: '⇄ Invertido',
    btnRevYes: '⇄ Sim',
    btnRevNo: 'Normal',
    lblTextSuffix: 'texto',
    thRawTxt: 'Texto original',
    thMappedTxt: 'Convertido para',
    thActTxt: 'Ação',
    chipPreamble: 'linha(s) de título ignoradas',
    chipQualtrics: 'cabeçalhos Qualtrics removidos',
    chipSummary: 'linha(s) Total/Média ignoradas',
    chipPreview: 'envios de teste/incompletos ignorados',
    chipSentinel: 'códigos ausentes (-99/NA) limpos',
    fileXlsxSuffix: 'BIVEC_Limpo_Numerico.xlsx',
    fileCsvSuffix: 'BIVEC_SPSS_Numerico.csv',
    fileDocxSuffix: 'BIVEC_Tabela_ABNT_APA7.docx',
    guardrail: 'Uso estritamente analítico: os sinais servem para triagem de sensibilidade e qualidade de dados. Não use para recusar pagamento em painéis sem regras prévias nem para excluir trabalhadores saudáveis. Não detecta agentes de IA coerentes.',
    errXls: 'Arquivo Excel antigo (.xls). Abra no Excel, vá em Arquivo → Salvar como → Pasta de Trabalho do Excel (.xlsx) ou CSV e envie novamente.',
    errGeneric: 'Não foi possível ler este arquivo. Verifique se é um .xlsx, .csv ou .tsv válido com cabeçalhos na primeira linha.',
    buckets: {
      flat: 'Mesma opção repetida / sem variação',
      pattern: 'Padrão mecânico (1-2-3 / zigue-zague)',
      fatigue: 'Fadiga no fim do questionário',
      inconsistent: 'Respostas contraditórias',
      outlier: 'Combinação muito atípica',
      speeder: 'Respondeu rápido demais',
      text: 'Texto duplicado ou colado de IA',
      exactDup: 'Envio duplicado exato (clique duplo)'
    }
  },
  en: {
    steps: ['1. Drop file', '2. Auto-check', '3. Results & download'],
    dropTitle: 'Drop your survey Excel (.xlsx) or CSV file here',
    dropSub: 'Works with Google Forms, Excel, Qualtrics, Microsoft Forms, REDCap, KoBo, and LimeSurvey.',
    dropBtn: 'Choose file from your device',
    dropFormats: 'Formats: .xlsx, .csv, .tsv · No account · Up to 50,000 rows locally in your browser',
    lockText: '100% private in your browser: your file never leaves your computer · 0 bytes uploaded · 100% local in your browser',
    demoPrompt: 'Want to test before loading your own survey?',
    demoBtn: 'Try built-in 300-row sample survey',
    mobTitle: 'Is your Excel file on your computer?',
    mobSub: 'Preview the built-in sample here or send this link to yourself so you can open it on desktop.',
    mobWa: 'Send link to myself via WhatsApp',
    mobCopy: 'Copy link',
    waText: 'Open on desktop to convert Google Forms Likert text to numbers and clean survey data locally (0-upload): ',
    parsing: 'Reading file locally in your browser...',
    auditing: 'Screening responses and computing reliability...',
    newFile: 'Load another file',
    editColsBtn: 'Adjust columns & reverse items',
    sheetLabel: 'Excel sheet:',
    customTitle: 'We found questions using a custom text scale',
    customSub: 'Order the options from lowest (1) to highest to convert them into numbers automatically:',
    invertOrder: 'Reverse order',
    startZero: 'Start at 0 (e.g., 0 to 3)',
    ignoreCustom: 'Ignore these columns (not Likert)',
    applyCustom: 'Apply scale and analyze survey',
    mixedTitle: 'Your file mixes different Likert scale widths',
    mixedSub: 'To avoid distorting Cronbach alpha/omega or outlier detection, choose how to analyze them:',
    mixedSplit: 'Auto-split into separate scale blocks by option count (Recommended)',
    mixedTogether: 'Analyze all items together in one block',
    mixedContinue: 'Analyze with this setup',
    noItemsTitle: 'No numeric or Likert survey columns were found on this sheet',
    noItemsSub: 'If your workbook has multiple tabs, switch sheets above or manually pick columns to include.',
    kpiValid: 'Valid responses',
    kpiReview: 'Flagged to review',
    kpiRel: 'Clean reliability',
    kpiConv: 'Conversion ready',
    kpiScaleNum: 'Numeric verified',
    kpiTextToNum: 'Text → numbers',
    kpiTimeOk: 'Duration checked',
    relStable: 'Stable',
    relImproved: 'Improved',
    relShifted: 'Shifted: report both',
    tiers: {
      lenient: { label: 'Light', desc: 'Light: flags only obvious anomalies (full flatlining or exact copied text).' },
      moderate: { label: 'Recommended', desc: 'Recommended: flags a row only when 2+ independent signals converge or responses are completely flat.' },
      strict: { label: 'Strict', desc: 'Strict: flags any row triggering at least 1 indicator (useful for sensitivity bounds).' }
    },
    dlXlsx: 'Download Clean Numeric Excel (.xlsx)',
    dlXlsxHint: 'Ready for SPSS, Jamovi, JASP & Excel · 5 sheets: Clean numeric data, Flagged original, Before vs. After, Codebook & Metadata.',
    dlApa: 'Copy APA 7 paragraph',
    dlWord: 'APA 7 Word Table (.docx)',
    dlCsv: 'Clean Numeric CSV (SPSS/R)',
    optShorten: 'Shorten long headers (Q1, Q2...) and keep full questions in Codebook',
    optRevAppend: 'Append reverse-coded columns (_rev) and subscale mean scores',
    optRecodeOnly: 'Convert text to numbers only (keep all rows without exclusions)',
    optExcludePii: 'Anonymize: exclude email columns on export (recommended)',
    unrevTitle: 'Possible un-reversed negative items detected',
    unrevSub: 'These items correlate negatively with the rest of your scale. If they are reverse-worded, flipping them fixes alpha/omega and prevents false flags.',
    unrevBtn: 'Reverse these items and recalculate',
    unrevDismiss: 'Not reversed',
    nameRevHint: 'Columns look reverse-keyed by name:',
    nameRevBtn: 'Mark as reversed',
    shortScaleTitle: 'Short scale detected: conservative screening active',
    shortScaleSub: 'Post-hoc statistical indicators have lower power under 12 items. The engine avoids false positives; pair with duration timers or attention checks when available.',
    smallNTitle: 'Small sample (N < 30):',
    smallNSub: 'Indicators are exploratory; at least 30 respondents are recommended for stable calibration.',
    dupTitle: 'Exact duplicate submissions detected (possible double-click)',
    dupToggle: 'Exclude exact duplicate rows from Clean Excel (keep first submission only)',
    attrWarnTitle: 'Subgroup balance warning:',
    attrWarnSub: 'One subgroup lost disproportionately more responses. Report both raw and screened results transparently.',
    breakdownTitle: 'What signals were found?',
    breakdownHint: 'Individual alert counts across the sample. Under Recommended mode, a row is only flagged for review when 2+ independent signals converge (or answers are completely flat).',
    breakdownEmpty: 'No anomalies flagged under the selected tier.',
    inspectorTitle: 'Row-by-row review (human-in-the-loop)',
    filterFlagged: 'Flagged',
    filterAll: 'All rows',
    thRow: 'Excel Row', thStatus: 'Status', thReasons: 'Plain-language reasons', thSample: 'First answers', thAction: 'Decision',
    stValid: 'Valid', stReview: 'Review',
    btnKeep: 'Include as valid', btnExclude: 'Exclude',
    sensTitle: 'Before vs. After Sensitivity Table',
    thScale: 'Scale', thN: 'N', thMean: 'Mean (SD)', thAlpha: 'Alpha (α)', thOmega: 'Omega (ω)', thImpact: 'Impact',
    apaTableNote: 'Note. Descriptive statistics and internal consistency before and after convergent multi-indicator screening (Ward & Meade, 2023).',
    bootBtn: 'Compute 95% Bootstrap CIs (1,000 resamples)',
    bootRunning: 'Running 1,000 resamples...',
    proseTitle: 'Ready-to-paste Methods Paragraph',
    tabs: { apa7: 'APA 7', osf: 'OSF Preregistration', bibtex: 'BibTeX', ris: 'RIS (Zotero/EndNote)' },
    copyText: 'Copy text',
    copied: '✓ Copied',
    techSummary: 'Methodological details & reproducibility (for reviewers, R, and open science)',
    techStrat: 'Enable cross-cultural / within-group calibration (protects extreme response styles)',
    techRand: 'Item order was randomized per respondent (disables consecutive straightlining/Markov)',
    techExp: 'Group column is a randomized experimental arm (disables within-arm calibration)',
    techUnipolar: 'Protect asymptomatic all-"Never"/0 responses (ideal for clinical & workplace scales)',
    dlR: 'Reproducible R script (.R)',
    dlJson: 'JSON Audit Manifest (SHA-256)',
    dlRawCsv: 'Full technical audit CSV',
    colsTitle: 'Active columns & reverse-keyed items',
    colsTip: 'Have an embedded attention-check / trap item? Uncheck it here so it does not distort reliability.',
    colsApply: 'Apply changes & recalculate',
    attHint: 'Attention check?',
    typosChip: 'minor typo(s) safely recovered',
    typosBtn: 'Review / undo',
    typosUndo: 'Set blank',
    lblRows: 'rows',
    lblItems: 'items',
    lblItemsShort: 'items',
    lblOf: 'of',
    thCol: 'Column',
    thType: 'Type',
    thRev: '⇄ Reverse',
    btnRevYes: '⇄ Yes',
    btnRevNo: 'Normal',
    lblTextSuffix: 'text',
    thRawTxt: 'Original text',
    thMappedTxt: 'Mapped to',
    thActTxt: 'Action',
    chipPreamble: 'title preamble row(s) skipped',
    chipQualtrics: 'Qualtrics metadata headers stripped',
    chipSummary: 'Total/Average summary row(s) skipped',
    chipPreview: 'preview/incomplete row(s) skipped',
    chipSentinel: 'missing-value codes (-99/NA) cleaned',
    fileXlsxSuffix: 'BIVEC_Clean_Numeric.xlsx',
    fileCsvSuffix: 'BIVEC_SPSS_Numeric.csv',
    fileDocxSuffix: 'BIVEC_APA7_Table.docx',
    guardrail: 'Analytical use only: flags are for post-hoc sensitivity screening, not for rejecting Prolific compensation without pre-approved attention checks or deleting healthy workers from compliance reports. Static Likert metrics cannot reliably catch persona-consistent LLM agents (Westwood, 2025).',
    errXls: 'Legacy binary .xls file detected. Open in Excel, choose File → Save As → Excel Workbook (.xlsx) or CSV, and drop it here.',
    errGeneric: 'Could not read this file. Please ensure it is a valid .xlsx, .csv, or .tsv file with column headers.',
    buckets: {
      flat: 'Same option repeated / flat',
      pattern: 'Repeating pattern (1-2-3 / zig-zag)',
      fatigue: 'Late-survey fatigue',
      inconsistent: 'Contradictory answers',
      outlier: 'Unusual answer combination',
      speeder: 'Completed too fast',
      text: 'Copied text or pasted AI reply',
      exactDup: 'Exact duplicate submission'
    }
  }
};

function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function fmtLocaleNum(v, dec, locale) {
  if (!Number.isFinite(v)) return '-';
  const s = v.toFixed(dec);
  return (locale === 'es' || locale === 'pt' || locale === 'fr') ? s.replace('.', ',') : s;
}

function copyTextSafe(txt, btn, copiedLabel) {
  if (window.BivecCopy) { window.BivecCopy(txt, btn, copiedLabel); return; }
  const orig = btn ? btn.textContent : '';
  const flash = () => {
    if (!btn) return;
    btn.textContent = copiedLabel;
    setTimeout(() => { btn.textContent = orig; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(flash).catch(flash);
  } else {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    flash();
  }
}

const HELP_TIPS = {
  fr: {
    rel: 'Indique si vos questions vont bien ensemble (de 0 à 1 ; au-dessus de 0,70, c\'est en général bon). Si l\'enquête mélange plusieurs thèmes, calculez la fidélité pour chaque thème.',
    rev: 'Un item inversé est une question formulée à l\'envers (ex. « Je n\'aime pas travailler en équipe » dans une enquête sur le travail en équipe). Son score est retourné (5→1, 4→2) pour ne pas fausser les moyennes.',
    tiers: 'Vous n\'avez rien à changer : « Recommandé » est déjà équilibré. Choisissez « Léger » pour exclure le minimum ou « Strict » pour revoir les cas douteux.',
    signals: 'Contradictoire : réponses opposées à des questions très proches. Atypique : combinaison de réponses très rare dans le groupe. Répétée : même option cochée plusieurs fois de suite.',
    sens: 'Compare vos moyennes et votre fidélité avant et après le retrait des lignes signalées. « Stable » veut dire que le nettoyage ne déforme pas vos résultats.',
    sha: 'Le code SHA-256 est l\'empreinte unique de votre fichier d\'origine. Il sert seulement si une revue vous demande de prouver que le tableau vient bien de ce fichier.',
    acadSummary: 'Pour un mémoire ou un article : tableau avant/après et paragraphe APA 7',
    acadPill: 'Facultatif · Pour un mémoire ou un article',
    acadIntro: 'Si vous voulez seulement l\'Excel ou le CSV propre, passez cette partie. Pour un mémoire ou un article, le tableau comparatif et le texte de méthode sont prêts ici.',
    techSummary: 'Détails techniques pour les évaluateurs et R',
    techPill: 'Facultatif · Avancé',
    techIntro: 'Rien à toucher ici pour utiliser votre base propre. Cette zone s\'adresse aux évaluateurs qui demandent un script R, un réglage par pays ou le manifeste SHA-256.',
    safeOrigin: 'Votre fichier d\'origine n\'est jamais modifié. Si vous rechargez la page, déposez-le à nouveau (2 secondes).'
  },
  es: {
    rel: 'Mide si tus preguntas son coherentes entre sí (va de 0 a 1; arriba de 0,70 suele ser bueno). Si tu encuesta mezcla varios temas distintos, calcula la fiabilidad por separado para cada tema.',
    rev: 'Un ítem inverso es una pregunta redactada al revés (ej. "No me gusta trabajar en equipo" dentro de una encuesta sobre trabajo en equipo). Su puntuación se voltea (5→1, 4→2) para no dañar tus promedios.',
    tiers: 'No necesitas cambiarlo: "Recomendado" ya aplica el equilibrio ideal. Solo cambia a "Suave" si quieres excluir lo mínimo o a "Estricto" para revisar casos dudosos.',
    signals: 'Contradictorio: respondió cosas opuestas en preguntas muy parecidas. Atípico: su combinación de respuestas es muy inusual frente al resto del grupo. Repetida: marcó la misma opción muchas veces seguidas.',
    sens: 'Compara tus promedios y fiabilidad antes y después de quitar las filas marcadas. Si dice "Estable", limpiar esos casos no distorsiona tus resultados.',
    sha: 'El código SHA-256 es la huella digital única de tu archivo Excel original (no de BIVEC). Sirve solo si una revista científica te pide demostrar que la tabla salió de ese archivo sin alterarlo.',
    acadSummary: 'Para tesis o artículo: Comparativa Antes vs. Después y párrafo APA 7',
    acadPill: 'Opcional · Solo si entregas tesis o paper',
    acadIntro: 'Si solo necesitas tu Excel o CSV limpio para trabajar, puedes saltar esta sección. Si estás haciendo una tesis o artículo, aquí tienes la comparativa y el texto metodológico listos.',
    techSummary: 'Detalles técnicos para revisores científicos y R',
    techPill: 'Opcional · Avanzado',
    techIntro: 'No necesitas tocar nada aquí para usar tu encuesta limpia. Esta zona es solo para revisores académicos que piden código en R, ajustes por país o manifiesto SHA-256.',
    safeOrigin: 'Tu archivo original nunca se modifica. Si recargas la página, solo vuelve a subirlo (tarda 2 segundos).'
  },
  pt: {
    rel: 'Mede se as perguntas são coerentes entre si (vai de 0 a 1; acima de 0,70 costuma ser bom). Se o questionário mistura vários temas, calcule a fiabilidade separadamente por tema.',
    rev: 'Um item invertido é uma pergunta redigida ao contrário (ex.: "Não gosto de trabalhar em equipe" numa pesquisa sobre trabalho em equipe). A nota é invertida (5→1) para não distorcer a média.',
    tiers: 'Você não precisa mexer aqui: "Recomendado" já usa o equilíbrio ideal. Mude para "Leve" ou "Rigoroso" apenas se quiser testar outro corte.',
    signals: 'Contraditório: respondeu coisas opostas em perguntas parecidas. Atípico: padrão de respostas muito incomum frente ao resto do grupo. Repetida: marcou a mesma opção várias vezes seguidas.',
    sens: 'Compara suas médias e fiabilidade antes e depois de remover as linhas marcadas. Se indicar "Estável", a limpeza não distorceu os resultados.',
    sha: 'O código SHA-256 é a impressão digital única do seu arquivo original. Serve apenas para comprovar rastreabilidade em revisões científicas.',
    acadSummary: 'Para TCC ou artigo: Comparativo Antes vs. Depois e texto ABNT / APA 7',
    acadPill: 'Opcional · Só para TCC ou pesquisa',
    acadIntro: 'Se você só precisa do Excel ou CSV limpo, pode pular esta parte. Se estiver escrevendo TCC ou artigo, aqui estão a tabela comparativa e a redação prontas.',
    techSummary: 'Detalhes técnicos para revisores científicos e R',
    techPill: 'Opcional · Avançado',
    techIntro: 'Você não precisa alterar nada aqui para usar seu Excel limpo. Área destinada apenas a revisores que pedem script R ou manifesto SHA-256.',
    safeOrigin: 'Seu arquivo original nunca é alterado. Se recarregar a página, basta enviar novamente (leva 2 segundos).'
  },
  en: {
    rel: 'Measures how consistently your items hang together (0 to 1; above 0.70 is typically good). If your survey mixes several topics, check reliability separately for each topic.',
    rev: 'A reverse-worded item is phrased in the opposite direction (e.g., "I dislike teamwork" in a teamwork scale). Its score is flipped (5→1) so averages stay accurate.',
    tiers: 'You do not need to change this: "Recommended" already uses the balanced default. Switch to Light or Strict only if you want to compare bounds.',
    signals: 'Inconsistent/contradiction: opposite answers on similar questions. Unusual: response pattern stands far out from the rest of the sample. Repeated: same option clicked many times in a row.',
    sens: 'Compares means and reliability before vs. after removing flagged rows. "Stable" means screening did not distort your results.',
    sha: 'The SHA-256 hash is a unique digital fingerprint of your original file, useful only if a journal reviewer asks for file provenance.',
    acadSummary: 'For thesis or journal paper: Before vs. After Table & APA 7 Paragraph',
    acadPill: 'Optional · Academic reporting',
    acadIntro: 'If you only need your clean Excel or CSV, you can skip this section. If you are writing a thesis or paper, your sensitivity table and methods text are ready here.',
    techSummary: 'Technical details for peer reviewers & R',
    techPill: 'Optional · Advanced',
    techIntro: 'You do not need to touch anything here to use your clean dataset. This drawer is only for reviewers who ask for an R script, country calibration, or SHA-256 manifest.',
    safeOrigin: 'Your original file is never modified. If you refresh the page, just drop it again (takes 2 seconds).'
  }
};

function helpTip(text) {
  return `<span class="ca-help"><button type="button" class="ca-help-btn" aria-label="?" aria-expanded="false">?</button><span class="ca-help-pop" role="tooltip">${escHtml(text)}</span></span>`;
}

class WorkerBridge {
  constructor() {
    this.worker = null;
    this.reqId = 1;
    this.pending = new Map();
    try {
      this.worker = new Worker('/shared/careless-audit/worker.js?v=20261229v394', { type: 'module' });
      this.worker.onmessage = (ev) => {
        const { id, ok, error, ...rest } = ev.data || {};
        const p = this.pending.get(id);
        if (!p) return;
        this.pending.delete(id);
        if (ok) p.resolve(rest);
        else p.reject(Object.assign(new Error(error?.message || 'WORKER_ERROR'), { code: error?.code }));
      };
      this.worker.onerror = () => {
        for (const p of this.pending.values()) p.reject(new Error('WORKER_CRASH'));
        this.pending.clear();
        this.worker = null;
      };
    } catch {
      this.worker = null;
    }
  }

  call(type, payload, transfer = []) {
    if (!this.worker) return Promise.reject(new Error('WEB_WORKER_UNAVAILABLE'));
    return new Promise((resolve, reject) => {
      const id = this.reqId++;
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, type, payload }, transfer);
    });
  }
}

export function mountCarelessCleaner(rootEl) {
  if (!rootEl) return;
  const locale = ['es', 'en', 'pt', 'fr'].includes(rootEl.dataset.locale) ? rootEl.dataset.locale : 'es';
  const t = I18N[locale];
  const rLbl = REASON_LABELS[locale];
  const bridge = new WorkerBridge();

  const state = {
    screen: 0, // 0=dropzone, 1=confirm(custom/mixed/empty), 2=results
    busy: null,
    errorMsg: null,
    dataset: null,
    audit: null,
    tier: 'moderate',
    proseTab: locale === 'pt' ? 'abnt' : 'apa7',
    filterMode: 'flagged',
    showColsPanel: false,
    showTyposPanel: false,
    dismissUnrev: false,
    // User configuration
    customOrders: [], // per customLikertGroup: { colIndices, labels, startZero, ignored }
    mixedSplitMode: 'split', // 'split' | 'together'
    excludedCols: new Set(),
    reverseMatIndices: new Set(),
    undoTypos: [],
    excludeExactDups: false,
    stratifyByGroup: false,
    itemOrderRandomized: false,
    experimentalArm: false,
    unipolarOverride: undefined, // undefined = auto, true/false = explicit
    manualKeep: new Map(), // rowIndex -> 0|1
    inspectorPage: 0,
    acadOpen: false,
    isRealFile: false,
    // Export checkboxes
    shortenHeaders: true,
    revAppend: true,
    recodeOnly: false,
    excludePii: true,
    splitMultiSelect: true,
    // Demo presets
    demoScales: null,
    bootDone: false,
    bootLoading: false
  };

  function getBaseName() {
    const raw = state.dataset?.diagnostics?.fileName || 'encuesta';
    return raw.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 48) || 'encuesta';
  }

  function buildAuditOptions(runBootstrap = false) {
    const ds = state.dataset;
    let scales = state.demoScales || undefined;
    if (!scales && ds && ds.diagnostics?.mixedScaleWidths?.detected && state.mixedSplitMode === 'split') {
      const byK = new Map();
      (ds.itemCols || []).forEach((c, j) => {
        const kv = c.k || 5;
        if (!byK.has(kv)) byK.set(kv, []);
        byK.get(kv).push(j);
      });
      if (byK.size >= 2) {
        scales = Array.from(byK.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([kv, indices]) => ({
            name: locale === 'en' ? `Scale_${kv}pt` : locale === 'fr' ? `Echelle_${kv}pts` : `Escala_${kv}pts`,
            indices
          }));
      }
    }
    const opts = {
      reverseIndices: Array.from(state.reverseMatIndices).sort((a, b) => a - b),
      scales,
      excludeExactDuplicates: state.excludeExactDups,
      stratifyByGroup: state.stratifyByGroup,
      itemOrderRandomized: state.itemOrderRandomized,
      groupRole: state.experimentalArm ? 'experimental_arm' : 'observational',
      runBootstrap
    };
    if (state.unipolarOverride !== undefined) opts.unipolarScale = state.unipolarOverride;
    return opts;
  }

  function buildOverridesPayload() {
    const customScaleMaps = [];
    for (const grp of state.customOrders) {
      if (grp.ignored) continue;
      const base = grp.startZero ? 0 : 1;
      const map = {};
      grp.labels.forEach((lbl, idx) => { map[lbl] = base + idx; });
      customScaleMaps.push({ colIndices: grp.colIndices, labelToValue: map });
    }
    return {
      customScaleMaps,
      excludeItemIndices: Array.from(state.excludedCols),
      undoTypoCorrections: state.undoTypos
    };
  }

  function initCustomOrdersFromDataset(ds) {
    state.customOrders = (ds.diagnostics?.customLikertGroups || []).map(g => ({
      colIndices: g.colIndices || [],
      columns: g.columns || [],
      labels: (g.labels || []).slice(),
      startZero: false,
      ignored: false
    }));
  }

  async function handleParsedDataset(ds, isDemo = false, demoDefaults = null) {
    state.dataset = ds;
    state.audit = null;
    state.errorMsg = null;
    state.manualKeep.clear();
    state.excludedCols.clear();
    state.undoTypos = [];
    state.dismissUnrev = false;
    state.bootDone = false;
    state.acadOpen = false;
    state.isRealFile = !isDemo;
    state.demoScales = isDemo && demoDefaults ? demoDefaults.scales : null;
    state.reverseMatIndices = new Set(isDemo && demoDefaults ? demoDefaults.reverseIndices : []);
    state.unipolarOverride = isDemo ? false : undefined;
    initCustomOrdersFromDataset(ds);

    const needsCustom = state.customOrders.length > 0;
    const needsMixed = Boolean(ds.diagnostics?.mixedScaleWidths?.detected);
    const noItems = (ds.p || 0) < 2;

    if (needsCustom || needsMixed || noItems) {
      state.screen = 1;
      state.busy = null;
      render();
      return;
    }

    // Smart Auto-Skip (~80% of files): audit immediately and land straight on Screen 2!
    await runFullAudit(false);
  }

  async function runFullAudit(applyOverrides = true, runBootstrap = false) {
    state.busy = runBootstrap ? t.bootRunning : t.auditing;
    if (runBootstrap) state.bootLoading = true;
    render();
    try {
      const overrides = applyOverrides ? buildOverridesPayload() : {};
      let res;
      if (applyOverrides && (overrides.customScaleMaps.length || overrides.excludeItemIndices.length || overrides.undoTypoCorrections.length)) {
        res = await bridge.call('APPLY_OVERRIDES_AND_AUDIT', { overrides, auditOptions: buildAuditOptions(runBootstrap), locale });
        state.dataset = res.dataset;
      } else {
        res = await bridge.call('RUN_AUDIT', { auditOptions: buildAuditOptions(runBootstrap), locale });
      }
      state.audit = res.audit;
      state.screen = 2;
      if (runBootstrap) state.bootDone = true;
    } catch (err) {
      state.errorMsg = err.message || t.errGeneric;
    } finally {
      state.busy = null;
      state.bootLoading = false;
      render();
    }
  }

  async function onFileSelected(file) {
    if (!file) return;
    state.busy = t.parsing;
    state.errorMsg = null;
    render();
    try {
      const buf = await file.arrayBuffer();
      const res = await bridge.call('PARSE_FILE', { buffer: buf, fileName: file.name }, [buf]);
      await handleParsedDataset(res.result, false, null);
    } catch (err) {
      state.busy = null;
      state.errorMsg = (err.code === 'LEGACY_XLS_UNSUPPORTED' || /BIFF8|\.xls/i.test(err.message)) ? t.errXls : t.errGeneric;
      render();
    }
  }

  async function onLoadDemo() {
    state.busy = t.auditing;
    state.errorMsg = null;
    render();
    try {
      const res = await bridge.call('LOAD_DEMO', { locale });
      await handleParsedDataset(res.result, true, res.demoDefaults);
    } catch (err) {
      state.busy = null;
      state.errorMsg = err.message || t.errGeneric;
      render();
    }
  }

  function getActiveKeepMask() {
    const a = state.audit;
    if (!a) return [];
    return a.rows.map(r => {
      if (state.manualKeep.has(r.i)) return state.manualKeep.get(r.i);
      return state.tier === 'lenient' ? r.keepLenient : (state.tier === 'strict' ? r.keepStrict : r.keepModerate);
    });
  }

  function getTierCounts() {
    const s = state.audit.sensitivity[state.tier];
    let nClean = s.nClean;
    let nExc = s.nExcluded;
    if (state.manualKeep.size > 0) {
      for (const [ri, val] of state.manualKeep.entries()) {
        const r = state.audit.rows[ri];
        if (!r) continue;
        const base = state.tier === 'lenient' ? r.keepLenient : (state.tier === 'strict' ? r.keepStrict : r.keepModerate);
        if (val !== base) {
          if (val === 1) { nClean++; nExc--; }
          else { nClean--; nExc++; }
        }
      }
    }
    return { nRaw: s.nRaw, nClean, nExc, pctValid: s.nRaw ? (nClean / s.nRaw) * 100 : 0, pctExc: s.nRaw ? (nExc / s.nRaw) * 100 : 0 };
  }

  function renderStepper() {
    const ariaLbl = locale === 'en' ? 'Progress' : (locale === 'pt' ? 'Progresso' : locale === 'fr' ? 'Progression' : 'Progreso');
    return `<div class="ca-steps" aria-label="${ariaLbl}">${t.steps.map((lbl, idx) => {
      const cls = idx === state.screen ? 'is-active' : (idx < state.screen ? 'is-done' : '');
      return `<span class="ca-step ${cls}">${escHtml(lbl)}</span>`;
    }).join('')}</div>`;
  }

  function renderScreen0() {
    const pageUrl = encodeURIComponent(location.href);
    const waHref = `https://wa.me/?text=${encodeURIComponent(t.waText)}${pageUrl}`;
    return `
      ${state.errorMsg ? `<div class="ca-alert ca-alert-err">${escHtml(state.errorMsg)}</div>` : ''}
      <div class="ca-drop" id="caDrop" role="region" tabindex="0" aria-labelledby="caDropTitle">
        <input type="file" id="caFileIn" accept=".xlsx,.csv,.tsv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden />
        <div class="ca-drop-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <h2 id="caDropTitle">${escHtml(t.dropTitle)}</h2>
        <p class="ca-drop-sub">${escHtml(t.dropSub)}</p>
        <button type="button" class="ca-drop-cta" id="caPickBtn">${escHtml(t.dropBtn)}</button>
        <p class="ca-drop-formats">${escHtml(t.dropFormats)}</p>
        <div class="ca-lock">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>${escHtml(t.lockText)}</span>
        </div>
      </div>
      <div class="ca-demo-bar">
        <span>${escHtml(t.demoPrompt)}</span>
        <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caDemoBtn">${escHtml(t.demoBtn)}</button>
      </div>`;
  }

  function renderSheetSelector(ds) {
    const names = ds?.diagnostics?.sheetNames || [];
    if (names.length <= 1) return '';
    const cur = ds.diagnostics.sheetIndex || 0;
    return `<label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.82rem;font-weight:600;">
      ${escHtml(t.sheetLabel)}
      <select id="caSheetSel" style="min-height:34px;border:1px solid #CBD5E1;border-radius:8px;padding:0 0.5rem;font:inherit;">
        ${names.map((nm, idx) => `<option value="${idx}"${idx === cur ? ' selected' : ''}>${escHtml(nm)}</option>`).join('')}
      </select>
    </label>`;
  }

  function renderScreen1() {
    const ds = state.dataset;
    const hasCustom = state.customOrders.length > 0;
    const hasMixed = Boolean(ds.diagnostics?.mixedScaleWidths?.detected);
    const noItems = (ds.p || 0) < 2 && !hasCustom;

    let html = `<div class="ca-diag-bar"><div class="ca-diag-head">
      <div class="ca-diag-title">${escHtml(ds.diagnostics?.fileName || 'Survey')} · ${ds.n} ${escHtml(t.lblRows)} · ${ds.p} ${escHtml(t.lblItems)}</div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">${renderSheetSelector(ds)}<button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caResetBtn">${escHtml(t.newFile)}</button></div>
    </div></div>`;

    if (noItems) {
      html += `<div class="ca-alert ca-alert-warn"><strong>${escHtml(t.noItemsTitle)}</strong><br>${escHtml(t.noItemsSub)}</div>`;
      html += renderColsEditor(ds);
      return html;
    }

    if (hasCustom) {
      state.customOrders.forEach((grp, gIdx) => {
        const base = grp.startZero ? 0 : 1;
        html += `<div class="ca-card">
          <h3>${escHtml(t.customTitle)} (${grp.columns.length})</h3>
          <p style="font-size:0.85rem;color:var(--ca-muted);margin:0 0 0.5rem;">${escHtml(t.customSub)}</p>
          ${grp.ignored ? `<div class="ca-alert ca-alert-warn">${escHtml(t.ignoreCustom)}</div>` : `
          <div class="ca-rank-list">
            ${grp.labels.map((lbl, i) => `<div class="ca-rank-item">
              <span class="ca-rank-num">${base + i}</span>
              <span class="ca-rank-lbl">${escHtml(lbl)}</span>
              <div class="ca-rank-btns">
                <button type="button" class="ca-rank-btn" data-rank-up="${gIdx}:${i}" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="ca-rank-btn" data-rank-dn="${gIdx}:${i}" aria-label="Bajar" ${i === grp.labels.length - 1 ? 'disabled' : ''}>↓</button>
              </div>
            </div>`).join('')}
          </div>`}
          <div style="display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;margin-top:0.6rem;">
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-rank-inv="${gIdx}">${escHtml(t.invertOrder)}</button>
            <label style="font-size:0.82rem;display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;">
              <input type="checkbox" data-rank-zero="${gIdx}" ${grp.startZero ? 'checked' : ''} /> ${escHtml(t.startZero)}
            </label>
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-rank-ign="${gIdx}">${escHtml(t.ignoreCustom)}</button>
          </div>
        </div>`;
      });
    }

    if (hasMixed) {
      const m = ds.diagnostics.mixedScaleWidths;
      const desc = m.distinctK.map(k => `${m.counts[k]} (${k} pts)`).join(' + ');
      html += `<div class="ca-card">
        <h3>${escHtml(t.mixedTitle)}: ${escHtml(desc)}</h3>
        <p style="font-size:0.85rem;color:var(--ca-muted);margin:0 0 0.65rem;">${escHtml(t.mixedSub)}</p>
        <div style="display:flex;flex-direction:column;gap:0.45rem;font-size:0.88rem;">
          <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;">
            <input type="radio" name="caMixedMode" value="split" ${state.mixedSplitMode === 'split' ? 'checked' : ''} /> <strong>${escHtml(t.mixedSplit)}</strong>
          </label>
          <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;">
            <input type="radio" name="caMixedMode" value="together" ${state.mixedSplitMode === 'together' ? 'checked' : ''} /> ${escHtml(t.mixedTogether)}
          </label>
        </div>
      </div>`;
    }

    html += `<div style="margin-top:0.9rem;"><button type="button" class="ca-btn" id="caApplyGateBtn">${escHtml(hasCustom ? t.applyCustom : t.mixedContinue)} →</button></div>`;
    return html;
  }

  function renderColsEditor(ds) {
    const attRe = /attention|atenci[oó]n|control|check|trap|bogus|select strongly|marca totalmente|responda/i;
    const itemByOrig = new Map();
    (ds.itemCols || []).forEach(ic => itemByOrig.set(ic.index, ic.matrixIndex));

    return `<div class="ca-card" id="caColsCard">
      <h3>${escHtml(t.colsTitle)}</h3>
      <p style="font-size:0.82rem;color:var(--ca-muted);margin:0 0 0.5rem;">${escHtml(t.colsTip)}</p>
      <div class="ca-col-scroll"><table class="ca-tbl">
        <thead><tr><th>✓</th><th>${escHtml(t.thCol)}</th><th>${escHtml(t.thType)}</th><th>${escHtml(t.thRev)}</th></tr></thead>
        <tbody>
          ${(ds.colMeta || []).filter(c => ['item', 'excluded_by_user', 'item_zero_var'].includes(c.role)).map(c => {
            const active = c.role === 'item' && !state.excludedCols.has(c.index);
            const matJ = itemByOrig.has(c.index) ? itemByOrig.get(c.index) : -1;
            const isRev = matJ >= 0 && state.reverseMatIndices.has(matJ);
            const isAtt = attRe.test(c.name) || attRe.test(c.questionLabel || '');
            return `<tr>
              <td><input type="checkbox" data-col-inc="${c.index}" ${active ? 'checked' : ''} /></td>
              <td><strong>${escHtml(c.name)}</strong>${isAtt ? ` <span class="ca-badge ca-badge-warn">${escHtml(t.attHint)}</span>` : ''}${c.questionLabel ? `<div style="font-size:0.75rem;color:var(--ca-muted);">${escHtml(c.questionLabel.slice(0, 75))}</div>` : ''}</td>
              <td>${c.textLikertMapping ? `1–${c.k || 5} ${escHtml(t.lblTextSuffix)}` : (c.k ? `${c.min ?? 1}–${c.max ?? c.k}` : c.role)}</td>
              <td>${matJ >= 0 ? `<button type="button" class="ca-btn ca-btn-sm ${isRev ? '' : 'ca-btn-soft'}" data-col-rev="${matJ}">${escHtml(isRev ? t.btnRevYes : t.btnRevNo)}</button>` : '-'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
      <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.83rem;margin:0.65rem 0;cursor:pointer;">
        <input type="checkbox" id="caUnipolarChk" ${(state.unipolarOverride !== undefined ? state.unipolarOverride : Boolean(state.audit?.unipolarProtected)) ? 'checked' : ''} />
        <span>${escHtml(t.techUnipolar)}</span>
      </label>
      <button type="button" class="ca-btn ca-btn-sm" id="caApplyColsBtn">${escHtml(t.colsApply)}</button>
    </div>`;
  }

  function renderScreen2() {
    const ds = state.dataset;
    const a = state.audit;
    const diag = ds.diagnostics || {};
    const counts = getTierCounts();
    const sens = a.sensitivity[state.tier];
    const sc0 = sens.scales[0] || {};

    // Auto-cleanup chips
    const chips = [];
    if (diag.preambleRowsSkipped > 0) chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.preambleRowsSkipped} ${escHtml(t.chipPreamble)}</span>`);
    if (diag.qualtricsHeaderRowsStripped > 0) chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.qualtricsHeaderRowsStripped} ${escHtml(t.chipQualtrics)}</span>`);
    if (diag.quarantinedSummaryRows > 0) chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.quarantinedSummaryRows} ${escHtml(t.chipSummary)}</span>`);
    if (diag.quarantinedPreviewOrIncompleteRows > 0) chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.quarantinedPreviewOrIncompleteRows} ${escHtml(t.chipPreview)}</span>`);
    if (diag.sentinelMissingRecoded > 0) chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.sentinelMissingRecoded} ${escHtml(t.chipSentinel)}</span>`);
    if ((diag.fuzzyTypoCorrections || []).length > 0) {
      chips.push(`<span class="ca-chip ca-chip-ok">✓ ${diag.fuzzyTypoCorrections.length} ${escHtml(t.typosChip)} <button type="button" id="caTyposBtn">${escHtml(t.typosBtn)}</button></span>`);
    }
    if (a.unipolarProtected) {
      chips.push(`<span class="ca-chip ca-chip-ok">✓ ${locale === 'en' ? 'Healthy all-minimum protected' : (locale === 'pt' ? 'Respostas sem sintomas protegidas' : locale === 'fr' ? 'Réponses sans symptômes protégées' : 'Respuestas sin síntomas protegidas')}</span>`);
    }

    // Proactive reverse-name hint (only if user hasn't marked them yet!)
    const revNameHints = (ds.itemCols || []).filter(c => /(?:_r|-r|\(r\)|_inv|inv\d*)$/i.test(c.name) && !state.reverseMatIndices.has(c.matrixIndex));
    if (revNameHints.length > 0) {
      chips.push(`<span class="ca-chip ca-chip-warn">${escHtml(t.nameRevHint)} ${escHtml(revNameHints.slice(0, 3).map(c => c.name).join(', '))} <button type="button" id="caMarkNamedRevBtn">${escHtml(t.nameRevBtn)}</button></span>`);
    }

    const isMultidimOmega = (sc) =>
      Number.isFinite(sc?.omegaClean) && Number.isFinite(sc?.alphaClean) &&
      sc.omegaClean < 0.25 && (sc.alphaClean - sc.omegaClean) > 0.35;

    // Reliability delta badge
    const dAl = Number.isFinite(sc0.deltaAlpha) ? sc0.deltaAlpha : 0;
    const dOm = (!isMultidimOmega(sc0) && Number.isFinite(sc0.deltaOmega)) ? sc0.deltaOmega : 0;
    let relBadge = `<span class="ca-badge ca-badge-ok">✓ ${escHtml(t.relStable)}</span>`;
    if (Math.abs(dOm) > 0.05 || Math.abs(dAl) > 0.05) {
      relBadge = dOm > 0.05 || dAl > 0.05
        ? `<span class="ca-badge ca-badge-ok">▲ ${escHtml(t.relImproved)}</span>`
        : `<span class="ca-badge ca-badge-warn"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.16em;margin-right:4px;" aria-hidden="true"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>${escHtml(t.relShifted)}</span>`;
    }

    const hasTextLikert = (ds.itemCols || []).some(c => Boolean(c.textLikertMapping));
    const kpi4Val = hasTextLikert ? `1–${a.k || 5}` : `${a.p}`;
    const kpi4Lbl = hasTextLikert ? t.kpiTextToNum : t.kpiScaleNum;
    const kpi4Sub = (!hasTextLikert && ds.hasDurations) ? t.kpiTimeOk : (hasTextLikert ? `${a.p} ${t.lblItems}` : t.kpiConv);

    // Breakdown bars (only show non-zero OR relevant active families)
    const activeBuckets = Object.entries(a.buckets).filter(([k, cnt]) => cnt > 0);
    const maxB = Math.max(1, ...activeBuckets.map(([, cnt]) => cnt));

    // Active prose text
    const prosePack = a.texts[state.tier] || a.texts.moderate;
    const proseVal = prosePack[state.proseTab] || prosePack.apa7;

    // Inspector rows (paginated 10 per page so long lists never bury tables below)
    const keepMask = getActiveKeepMask();
    const allFilteredRows = a.rows.filter(r => state.filterMode === 'all' || keepMask[r.i] === 0);
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(allFilteredRows.length / pageSize));
    if (state.inspectorPage >= totalPages) state.inspectorPage = totalPages - 1;
    if (state.inspectorPage < 0) state.inspectorPage = 0;
    const pageStart = state.inspectorPage * pageSize;
    const visibleRows = allFilteredRows.slice(pageStart, pageStart + pageSize);

    const hasDups = (diag.exactDuplicateResponseRows || []).length > 0;
    const hasAttrWarn = Boolean(sens.attrition && Number.isFinite(sens.attrition.pValue) && sens.attrition.pValue < 0.05);
    const hasShortWarn = a.warnings.includes('SHORT_SCALE_LOW_STATISTICAL_POWER');
    const hasSmallN = a.warnings.includes('SMALL_SAMPLE_LOW_CALIBRATION_POWER');
    const unrevItems = (!state.dismissUnrev && a.probableUnreversed.length > 0) ? a.probableUnreversed : [];

    const ht = HELP_TIPS[locale] || HELP_TIPS.es;
    const validPct = Math.round((counts.nClean / Math.max(1, counts.nRaw)) * 100);
    const sealTier = validPct >= 85 ? 'ok' : (validPct >= 70 ? 'warn' : 'bad');
    const sealBg = sealTier === 'ok' ? '#ECFDF5;color:#065F46;border-color:#A7F3D0' : (sealTier === 'warn' ? '#FFFBEB;color:#92400E;border-color:#FDE68A' : '#FEF2F2;color:#991B1B;border-color:#FECACA');
    const alphaShiftTxt = (Number.isFinite(sc0.alphaRaw) && Number.isFinite(sc0.alphaClean))
      ? ` · α ${sc0.alphaRaw.toFixed(2)} → ${sc0.alphaClean.toFixed(2)}`
      : '';
    const sealLbl = locale === 'en'
      ? `Validity Seal: ${validPct}% valid (${counts.nClean}/${counts.nRaw})${alphaShiftTxt}`
      : (locale === 'pt'
        ? `Selo de Validade: ${validPct}% válidos (${counts.nClean}/${counts.nRaw})${alphaShiftTxt}`
        : locale === 'fr' ? `Sceau de validité : ${validPct} % valides (${counts.nClean}/${counts.nRaw})${alphaShiftTxt}` : `Sello de Validez: ${validPct} % válidos (${counts.nClean}/${counts.nRaw})${alphaShiftTxt}`);
    const sealShieldSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5.2-3.4 9.8-8 11-4.6-1.2-8-5.8-8-11V6l8-4z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg>`;
    const moreFmtLbl = locale === 'en' ? 'More formats' : (locale === 'pt' ? 'Mais formatos' : locale === 'fr' ? 'Plus de formats' : 'Más formatos');
    const optsLbl = locale === 'en' ? 'Export options (5)' : (locale === 'pt' ? 'Opções de exportação (5)' : locale === 'fr' ? 'Options d\'export (5)' : 'Ajustes de exportación (5)');
    const studioLbl = locale === 'en' ? 'Open clean data in BIVEC Studio' : (locale === 'pt' ? 'Abrir base limpa no BIVEC Studio' : locale === 'fr' ? 'Ouvrir la base propre dans BIVEC Studio' : 'Abrir base limpia en BIVEC Studio');
    const icoCsv = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>';
    const icoDoc = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>';
    const icoCopy = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const icoStudio = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M6 15h4v-5h4V6h5"/></svg>';
    const icoDl = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    const icoChev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

    return `
      <!-- Compact Auto-Diagnosis Bar -->
      <div class="ca-diag-bar">
        <div class="ca-diag-head">
          <div class="ca-diag-title">${escHtml(diag.fileName || 'Survey')} · ${a.n} ${escHtml(t.lblRows)} · ${a.p} ${escHtml(t.lblItems)}</div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
            ${renderSheetSelector(ds)}
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caToggleColsBtn">${escHtml(t.editColsBtn)}</button>${helpTip(ht.rev)}
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caResetBtn">${escHtml(t.newFile)}</button>
          </div>
        </div>
        ${chips.length ? `<div class="ca-chips">${chips.join('')}</div>` : ''}
      </div>

      <!-- Compact Protocol Validity Strip (no 4x duplicate prose) -->
      <div class="ca-verdict ca-verdict-compact">
        <span class="ca-seal-pill" style="background:${sealBg};">${sealShieldSvg}${escHtml(sealLbl)}</span>
        <span class="ca-verdict-sub">${escHtml(ht.safeOrigin)}</span>
      </div>

      ${state.showTyposPanel && (diag.fuzzyTypoCorrections || []).length ? `
        <div class="ca-card">
          <h3>${escHtml(t.typosBtn)}</h3>
          <div class="ca-tbl-wrap"><table class="ca-tbl">
            <thead><tr><th>${escHtml(t.thCol)}</th><th>${escHtml(t.thRawTxt)}</th><th>${escHtml(t.thMappedTxt)}</th><th>${escHtml(t.thActTxt)}</th></tr></thead>
            <tbody>${diag.fuzzyTypoCorrections.map((ft, idx) => `<tr>
              <td>${escHtml(ft.column)}</td><td><code>${escHtml(ft.raw)}</code></td>
              <td><strong>${ft.rank}</strong> (${escHtml(ft.matched)})</td>
              <td><button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-undo-typo="${idx}">${escHtml(t.typosUndo)}</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>` : ''}

      ${state.showColsPanel ? renderColsEditor(ds) : ''}

      <!-- Actionable Banners -->
      ${(window.BivecPiiGuard && typeof window.BivecPiiGuard.scanTable === 'function' && !state.isDemo)
        ? window.BivecPiiGuard.renderBannerHtml(window.BivecPiiGuard.scanTable(ds.headers || [], ds.rows || [], { lang: locale }), locale, { autoExcluded: state.excludePii })
        : ''}
      ${unrevItems.length ? `<div class="ca-alert ca-alert-warn"><div class="ca-alert-row">
        <div><strong><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.16em;margin-right:4px;" aria-hidden="true"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>${escHtml(t.unrevTitle)}: ${escHtml(unrevItems.map(u => ds.itemCols[u.itemIndex]?.name || `#${u.itemIndex + 1}`).join(', '))}</strong>${helpTip(ht.rev)}<br>${escHtml(t.unrevSub)}</div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="ca-btn ca-btn-sm" id="caFlipUnrevBtn">⇄ ${escHtml(t.unrevBtn)}</button>
          <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caDismissUnrevBtn">${escHtml(t.unrevDismiss)}</button>
        </div>
      </div></div>` : ''}

      ${hasDups ? `<div class="ca-alert ca-alert-warn">
        <strong>${escHtml(t.dupTitle)} (${diag.exactDuplicateResponseRows.length})</strong><br>
        <label style="display:inline-flex;align-items:center;gap:0.4rem;margin-top:0.35rem;cursor:pointer;font-weight:600;">
          <input type="checkbox" id="caDupToggle" ${state.excludeExactDups ? 'checked' : ''} /> ${escHtml(t.dupToggle)}
        </label>
      </div>` : ''}

      ${hasShortWarn ? `<div class="ca-alert ca-alert-warn"><strong>${escHtml(t.shortScaleTitle)}</strong><br>${escHtml(t.shortScaleSub)}</div>` : ''}
      ${hasSmallN ? `<div class="ca-alert ca-alert-warn"><strong>${escHtml(t.smallNTitle)}</strong> ${escHtml(t.smallNSub)}</div>` : ''}
      ${hasAttrWarn ? `<div class="ca-alert ca-alert-warn"><strong><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.16em;margin-right:4px;" aria-hidden="true"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>${escHtml(t.attrWarnTitle)}</strong> ${escHtml(t.attrWarnSub)} (p = ${fmtLocaleNum(sens.attrition.pValue, 4, locale)})</div>` : ''}

      <!-- Hero Verdict KPI Strip -->
      <div class="ca-kpis">
        <div class="ca-kpi">
          <div class="ca-kpi-val is-ok">${counts.nClean}</div>
          <div class="ca-kpi-lbl">${escHtml(t.kpiValid)}</div>
          <div class="ca-kpi-sub">${fmtLocaleNum(counts.pctValid, 1, locale)} % ${escHtml(t.lblOf)} ${counts.nRaw}</div>
        </div>
        <div class="ca-kpi">
          <div class="ca-kpi-val is-warn">${counts.nExc}</div>
          <div class="ca-kpi-lbl">${escHtml(t.kpiReview)}</div>
          <div class="ca-kpi-sub">${fmtLocaleNum(counts.pctExc, 1, locale)} %</div>
        </div>
        <div class="ca-kpi">
          <div class="ca-kpi-val ca-kpi-rel">${isMultidimOmega(sc0) ? `α ${fmtLocaleNum(sc0.alphaClean, 2, locale)}` : `α ${fmtLocaleNum(sc0.alphaClean, 2, locale)} · ω ${fmtLocaleNum(sc0.omegaClean, 2, locale)}`}</div>
          <div class="ca-kpi-lbl">${escHtml(t.kpiRel)}${helpTip(ht.rel)}</div>
          <div class="ca-kpi-sub">${relBadge}</div>
        </div>
        <div class="ca-kpi">
          <div class="ca-kpi-val">${escHtml(kpi4Val)}</div>
          <div class="ca-kpi-lbl">${escHtml(kpi4Lbl)}</div>
          <div class="ca-kpi-sub">${escHtml(kpi4Sub)}</div>
        </div>
      </div>

      <!-- CAUSAL ORDER (v29.5/v29.6): Strictness + Export Options ABOVE Single Primary Download CTA -->
      <div class="ca-dl-box">
        <div class="ca-tiers" role="tablist">
          ${['lenient', 'moderate', 'strict'].map(tk => {
            const cnt = a.sensitivity[tk].nExcluded;
            const modCnt = a.sensitivity.moderate.nExcluded;
            const star = tk === 'moderate' ? '★ ' : '';
            const cntTxt = (tk === 'lenient' && cnt === modCnt) ? `(=${cnt})` : `· ${cnt}`;
            return `<button type="button" class="ca-tier ${state.tier === tk ? 'is-on' : ''}" data-tier="${tk}">${star}${escHtml(t.tiers[tk].label)} ${cntTxt}</button>`;
          }).join('')}
        </div>
        <p class="ca-tier-note">${escHtml(t.tiers[state.tier].desc)}${helpTip(ht.tiers)}</p>

        <details class="ca-opts-dd">
          <summary><span>${escHtml(optsLbl)}</span>${icoChev}</summary>
          <div class="ca-dl-opts">
            <label><input type="checkbox" id="caOptShorten" ${state.shortenHeaders ? 'checked' : ''} /> ${escHtml(t.optShorten)}</label>
            <label><input type="checkbox" id="caOptRev" ${state.revAppend ? 'checked' : ''} /> ${escHtml(t.optRevAppend)}</label>
            <label><input type="checkbox" id="caOptPii" ${state.excludePii ? 'checked' : ''} /> ${escHtml(locale === 'en' ? 'Anonymize: exclude emails, phones, IDs & names on export (recommended)' : (locale === 'pt' ? 'Anonimizar: excluir e-mails, telefones, CPF/IDs e nomes ao exportar (recomendado)' : locale === 'fr' ? 'Anonymiser : exclure e-mails, téléphones, numéros d\'identité et noms à l\'export (recommandé)' : 'Anonimizar: excluir correos, teléfonos, cédulas/DNI y nombres al exportar (recomendado)'))}</label>
            <label><input type="checkbox" id="caOptMultiSplit" ${state.splitMultiSelect ? 'checked' : ''} /> ${escHtml(locale === 'en' ? 'Split Google Forms multi-select checkboxes ("A, B") into binary 0/1 columns' : (locale === 'pt' ? 'Separar caixas de seleção múltipla do Google Forms ("A, B") em colunas 0/1' : locale === 'fr' ? 'Séparer les cases à choix multiples de Google Forms ("A, B") en colonnes 0/1' : 'Separar casillas múltiples de Google Forms ("A, B") en columnas 0/1'))}</label>
            <label><input type="checkbox" id="caOptRecodeOnly" ${state.recodeOnly ? 'checked' : ''} /> ${escHtml(t.optRecodeOnly)}</label>
          </div>
        </details>

        <div class="ca-dl-row ca-dl-split">
          <button type="button" class="ca-btn ca-btn-king" id="caDlXlsxBtn">${icoDl}<span>${escHtml(t.dlXlsx)}</span></button>
          <details class="ca-more-dd">
            <summary class="ca-btn ca-btn-soft">${escHtml(moreFmtLbl)} ${icoChev}</summary>
            <div class="ca-more-menu" role="menu">
              <button type="button" id="caDlCsvBtn">${icoCsv}<span>${escHtml(t.dlCsv)}</span></button>
              <button type="button" id="caDlWordBtn">${icoDoc}<span>${escHtml(t.dlWord)}</span></button>
              <button type="button" id="caQuickCopyBtn">${icoCopy}<span>${escHtml(t.dlApa)}</span></button>
              <button type="button" id="caOpenStudioBtn" class="is-accent">${icoStudio}<span>${escHtml(studioLbl)}</span></button>
            </div>
          </details>
        </div>
      </div>

      <!-- Row-by-Row Inspector (Desktop table -> Mobile cards <= 680px with visible Keep/Exclude button) -->
      <div class="ca-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
          <h3 style="margin:0;">${escHtml(t.inspectorTitle)}</h3>
          <div class="ca-tabs" style="margin:0;">
            <button type="button" class="ca-tab ${state.filterMode === 'flagged' ? 'is-on' : ''}" data-filter="flagged">${escHtml(t.filterFlagged)} (${counts.nExc})</button>
            <button type="button" class="ca-tab ${state.filterMode === 'all' ? 'is-on' : ''}" data-filter="all">${escHtml(t.filterAll)} (${a.n})</button>
          </div>
        </div>
        <div class="ca-tbl-wrap"><table class="ca-tbl ca-inspector-tbl">
          <thead><tr><th>${escHtml(t.thRow)}</th><th>${escHtml(t.thStatus)}</th><th>${escHtml(t.thReasons)}</th><th>${escHtml(t.thSample)}</th><th>${escHtml(t.thAction)}</th></tr></thead>
          <tbody>
            ${visibleRows.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--ca-muted);padding:1rem;">${escHtml(t.breakdownEmpty)}</td></tr>` : visibleRows.map(r => {
              const kept = keepMask[r.i] === 1;
              const snip = ds.rowSnippets[r.i] || { originalRow: r.i + 2, sample: '' };
              const humanReasons = r.reasons.map(code => rLbl[code] || code);
              if (r.exactDupOf > 0 && !r.reasons.includes('Exact_Duplicate_Row')) {
                humanReasons.push(`${rLbl.Exact_Duplicate_Row} (#${r.exactDupOf})`);
              }
              const reasonsHtml = humanReasons.length
                ? `<div class="ca-rchips">${humanReasons.map(rsn => `<span class="ca-rchip">${escHtml(rsn)}</span>`).join('')}</div>`
                : '<span style="color:var(--ca-muted);">—</span>';
              return `<tr class="${kept ? '' : 'is-flag'}">
                <td class="ca-c-row"><strong>#${snip.originalRow}</strong>${snip.duration !== null ? ` <span class="ca-c-dur">${snip.duration}s</span>` : ''}</td>
                <td class="ca-c-st"><span class="ca-badge ${kept ? 'ca-badge-ok' : 'ca-badge-warn'}">${escHtml(kept ? t.stValid : t.stReview)}</span></td>
                <td class="ca-c-rsn">${reasonsHtml}</td>
                <td class="ca-c-smp">${escHtml(snip.sample)}</td>
                <td class="ca-c-act"><button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-row-toggle="${r.i}">${escHtml(kept ? t.btnExclude : t.btnKeep)}</button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>
        ${totalPages > 1 ? `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-top:0.65rem;font-size:0.8rem;color:var(--ca-muted);">
          <span>${pageStart + 1}–${Math.min(pageStart + pageSize, allFilteredRows.length)} / ${allFilteredRows.length}</span>
          <div style="display:flex;gap:0.4rem;">
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-page-dir="-1" ${state.inspectorPage <= 0 ? 'disabled' : ''}>←</button>
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" data-page-dir="1" ${state.inspectorPage >= totalPages - 1 ? 'disabled' : ''}>→</button>
          </div>
        </div>` : ''}
      </div>

      <!-- Signal Breakdown -->
      <div class="ca-card">
        <h3>${escHtml(t.breakdownTitle)}${helpTip(ht.signals)}</h3>
        ${t.breakdownHint ? `<p style="font-size:0.82rem;color:var(--ca-muted);margin:0 0 0.65rem;">${escHtml(t.breakdownHint)}</p>` : ''}
        ${activeBuckets.length === 0 ? `<p style="font-size:0.86rem;color:var(--ca-muted);margin:0;">${escHtml(t.breakdownEmpty)}</p>` : `
          <div class="ca-bars">${activeBuckets.map(([bk, cnt]) => `
            <div class="ca-bar-row">
              <span>${escHtml(t.buckets[bk] || bk)}</span>
              <div class="ca-bar-track"><div class="ca-bar-fill" style="width:${Math.max(4, Math.round((cnt / maxB) * 100))}%"></div></div>
              <strong style="text-align:right;">${cnt}</strong>
            </div>`).join('')}</div>`}
      </div>

      <!-- Optional Academic Drawer: Before vs After + APA 7 Paragraph -->
      <details class="ca-details" id="caAcadDetails" ${state.acadOpen || state.bootDone ? 'open' : ''}>
        <summary><span>${escHtml(ht.acadSummary)} <span class="ca-opt-pill">${escHtml(ht.acadPill)}</span></span> <span>▾</span></summary>
        <div class="ca-details-body">
          <p class="ca-details-intro">${escHtml(ht.acadIntro)}</p>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
            <h3 style="margin:0;font-size:0.95rem;">${escHtml(t.sensTitle)}${helpTip(ht.sens)}</h3>
            ${!state.bootDone ? `<button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caBootBtn" ${state.bootLoading ? 'disabled' : ''}>${escHtml(state.bootLoading ? t.bootRunning : t.bootBtn)}</button>` : '<span class="ca-badge ca-badge-ok">✓ Bootstrap IC 95 %</span>'}
          </div>
          <div class="ca-tbl-wrap"><table class="ca-tbl">
            <thead><tr><th>${escHtml(t.thScale)}</th><th>${escHtml(t.thN)}</th><th>${escHtml(t.thMean)}</th><th>${escHtml(t.thAlpha)}</th><th>${escHtml(t.thOmega)}</th><th>${escHtml(t.thImpact)}</th></tr></thead>
            <tbody>
              ${sens.scales.map(sc => {
                const name = sc.name === 'Full_Scale' ? (locale === 'en' ? 'Full scale' : (locale === 'pt' ? 'Escala geral' : locale === 'fr' ? 'Échelle complète' : 'Escala general')) : sc.name;
                const aCi = sc.bootstrapCI?.alphaCleanCI || sc.bootstrapCI?.alphaClean;
                const oCi = sc.bootstrapCI?.omegaCleanCI || sc.bootstrapCI?.omegaClean;
                const ciAl = (Array.isArray(aCi) && Number.isFinite(aCi[0]) && Number.isFinite(aCi[1])) ? ` [${fmtLocaleNum(aCi[0], 2, locale)}, ${fmtLocaleNum(aCi[1], 2, locale)}]` : '';
                const ciOm = (Array.isArray(oCi) && Number.isFinite(oCi[0]) && Number.isFinite(oCi[1])) ? ` [${fmtLocaleNum(oCi[0], 2, locale)}, ${fmtLocaleNum(oCi[1], 2, locale)}]` : '';
                const multiOm = isMultidimOmega(sc);
                const shift = (!multiOm && Math.abs(sc.deltaOmega || 0) > 0.05) || Math.abs(sc.deltaAlpha || 0) > 0.05;
                return `<tr>
                  <td><strong>${escHtml(name)}</strong></td>
                  <td>${sens.nRaw} → ${counts.nClean}</td>
                  <td>${fmtLocaleNum(sc.meanRaw, 2, locale)} (${fmtLocaleNum(sc.sdRaw, 2, locale)}) → ${fmtLocaleNum(sc.meanClean, 2, locale)} (${fmtLocaleNum(sc.sdClean, 2, locale)})</td>
                  <td>${fmtLocaleNum(sc.alphaRaw, 3, locale)} → <strong>${fmtLocaleNum(sc.alphaClean, 3, locale)}</strong>${escHtml(ciAl)}</td>
                  <td>${multiOm ? '<span style="color:var(--ca-muted);font-size:0.78rem;">N/A (multidim.)</span>' : `${fmtLocaleNum(sc.omegaRaw, 3, locale)} → <strong>${fmtLocaleNum(sc.omegaClean, 3, locale)}</strong>${escHtml(ciOm)}`}</td>
                  <td><span class="ca-badge ${shift ? 'ca-badge-warn' : 'ca-badge-ok'}">${escHtml(shift ? t.relShifted : t.relStable)}</span></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table></div>

          <div style="margin-top:1.15rem;">
            <h3 style="margin:0 0 0.5rem;font-size:0.95rem;">${escHtml(t.proseTitle)}</h3>
            <div class="ca-tabs">
              ${Object.entries(t.tabs).map(([tk, lbl]) => `<button type="button" class="ca-tab ${state.proseTab === tk ? 'is-on' : ''}" data-prose="${tk}">${escHtml(lbl)}</button>`).join('')}
            </div>
            <div class="ca-prose-box" id="caProseText">${escHtml(proseVal)}</div>
            <div style="margin-top:0.65rem;">
              <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caCopyProseBtn">${escHtml(t.copyText)}</button>
            </div>
          </div>
        </div>
      </details>

      <!-- Collapsed Technical / Reviewer Drawer -->
      <details class="ca-details">
        <summary><span>${escHtml(ht.techSummary)} <span class="ca-opt-pill">${escHtml(ht.techPill)}</span></span> <span>▾</span></summary>
        <div class="ca-details-body">
          <p class="ca-details-intro">${escHtml(ht.techIntro)}</p>
          <div style="display:flex;flex-direction:column;gap:0.45rem;margin:0.65rem 0;">
            ${ds.groupCol ? `<label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;"><input type="checkbox" id="caTechStrat" ${state.stratifyByGroup ? 'checked' : ''} /> ${escHtml(t.techStrat)} (${escHtml(ds.groupCol.name)})</label>` : ''}
            <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;"><input type="checkbox" id="caTechRand" ${state.itemOrderRandomized ? 'checked' : ''} /> ${escHtml(t.techRand)}</label>
            ${ds.groupCol ? `<label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;"><input type="checkbox" id="caTechExp" ${state.experimentalArm ? 'checked' : ''} /> ${escHtml(t.techExp)}</label>` : ''}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:0.75rem 0;">
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caDlRBtn">${escHtml(t.dlR)}</button>
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caDlJsonBtn">${escHtml(t.dlJson)}</button>
            <button type="button" class="ca-btn ca-btn-soft ca-btn-sm" id="caDlRawCsvBtn">${escHtml(t.dlRawCsv)}</button>
          </div>
          <p style="font-size:0.76rem;color:var(--ca-muted);margin:0.5rem 0 0;word-break:break-all;">
            CarelessAudit v${escHtml(a.engineVersion)} (MIT) · SHA-256: <code>${escHtml(ds.sha256 || 'local')}</code>${helpTip(ht.sha)}
          </p>
        </div>
      </details>

      <div class="ca-guardrail">${escHtml(t.guardrail)}</div>`;
  }

  function render() {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('ca-active-results', state.screen >= 1);
    }
    const prevColScroll = rootEl.querySelector('.ca-col-scroll')?.scrollTop || 0;
    let body = renderStepper();
    if (state.busy) {
      body += `<div class="ca-card"><div class="ca-loading"><span class="ca-spin"></span><span>${escHtml(state.busy)}</span></div></div>`;
    } else if (state.screen === 0) {
      body += renderScreen0();
    } else if (state.screen === 1) {
      body += renderScreen1();
    } else {
      body += renderScreen2();
    }
    rootEl.innerHTML = body;
    const newColScroll = rootEl.querySelector('.ca-col-scroll');
    if (newColScroll && prevColScroll > 0) newColScroll.scrollTop = prevColScroll;
    bindEvents();
  }

  function parseSimpleCsvForStudio(csvText) {
    const clean = String(csvText || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], cell = '', inQ = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQ) {
        if (ch === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cell += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\r') { /* skip */ }
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    const nonEmpty = rows.filter(r => r.some(x => String(x || '').trim() !== ''));
    if (nonEmpty.length < 2) return null;
    return { columns: nonEmpty[0], grid: nonEmpty.slice(1) };
  }

  function bindEvents() {
    const q = (id) => rootEl.querySelector('#' + id);

    // Screen 0
    const drop = q('caDrop');
    const fileIn = q('caFileIn');
    const pickBtn = q('caPickBtn');
    if (drop && fileIn) {
      const openPicker = (e) => { if (e) e.stopPropagation(); fileIn.click(); };
      drop.addEventListener('click', (e) => { if (e.target.id !== 'caFileIn') openPicker(); });
      drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); } });
      if (pickBtn) pickBtn.addEventListener('click', openPicker);
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-drag'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('is-drag'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('is-drag');
        if (e.dataTransfer?.files?.[0]) onFileSelected(e.dataTransfer.files[0]);
      });
      fileIn.addEventListener('change', () => { if (fileIn.files?.[0]) onFileSelected(fileIn.files[0]); });
    }
    if (q('caDemoBtn')) q('caDemoBtn').addEventListener('click', onLoadDemo);
    if (q('caMobDemoBtn')) q('caMobDemoBtn').addEventListener('click', onLoadDemo);
    if (q('caMobCopyBtn')) q('caMobCopyBtn').addEventListener('click', (e) => {
      copyTextSafe(location.href, e.currentTarget, t.copied);
    });

    // Reset & Sheet switch
    if (q('caResetBtn')) q('caResetBtn').addEventListener('click', () => {
      state.screen = 0; state.dataset = null; state.audit = null; state.errorMsg = null; render();
    });
    if (q('caSheetSel')) q('caSheetSel').addEventListener('change', async (e) => {
      const sheetIndex = Number(e.target.value) || 0;
      state.busy = t.parsing; render();
      try {
        const res = await bridge.call('SWITCH_SHEET', { sheetIndex });
        await handleParsedDataset(res.result, false, null);
      } catch (err) {
        state.busy = null; state.errorMsg = err.message; render();
      }
    });

    // Screen 1 custom rankers & mixed scale
    rootEl.querySelectorAll('[data-rank-up]').forEach(btn => btn.addEventListener('click', () => {
      const [g, i] = btn.dataset.rankUp.split(':').map(Number);
      const arr = state.customOrders[g].labels;
      if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; render(); }
    }));
    rootEl.querySelectorAll('[data-rank-dn]').forEach(btn => btn.addEventListener('click', () => {
      const [g, i] = btn.dataset.rankDn.split(':').map(Number);
      const arr = state.customOrders[g].labels;
      if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; render(); }
    }));
    rootEl.querySelectorAll('[data-rank-inv]').forEach(btn => btn.addEventListener('click', () => {
      const g = Number(btn.dataset.rankInv);
      state.customOrders[g].labels.reverse(); render();
    }));
    rootEl.querySelectorAll('[data-rank-zero]').forEach(chk => chk.addEventListener('change', () => {
      const g = Number(chk.dataset.rankZero);
      state.customOrders[g].startZero = chk.checked; render();
    }));
    rootEl.querySelectorAll('[data-rank-ign]').forEach(btn => btn.addEventListener('click', () => {
      const g = Number(btn.dataset.rankIgn);
      state.customOrders[g].ignored = !state.customOrders[g].ignored; render();
    }));
    rootEl.querySelectorAll('input[name="caMixedMode"]').forEach(r => r.addEventListener('change', () => {
      state.mixedSplitMode = r.value;
    }));
    if (q('caApplyGateBtn')) q('caApplyGateBtn').addEventListener('click', () => runFullAudit(true, false));

    // Screen 2 controls
    if (q('caToggleColsBtn')) q('caToggleColsBtn').addEventListener('click', () => { state.showColsPanel = !state.showColsPanel; render(); });
    if (q('caTyposBtn')) q('caTyposBtn').addEventListener('click', () => { state.showTyposPanel = !state.showTyposPanel; render(); });
    rootEl.querySelectorAll('[data-undo-typo]').forEach(btn => btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.undoTypo);
      const ft = state.dataset?.diagnostics?.fuzzyTypoCorrections?.[idx];
      if (ft) { state.undoTypos.push({ column: ft.column, raw: ft.raw }); runFullAudit(true, false); }
    }));
    if (q('caMarkNamedRevBtn')) q('caMarkNamedRevBtn').addEventListener('click', () => {
      (state.dataset.itemCols || []).forEach(c => {
        if (/(?:_r|-r|\(r\)|_inv|inv\d*)$/i.test(c.name)) state.reverseMatIndices.add(c.matrixIndex);
      });
      runFullAudit(false, false);
    });
    if (q('caFlipUnrevBtn')) q('caFlipUnrevBtn').addEventListener('click', () => {
      (state.audit.probableUnreversed || []).forEach(u => state.reverseMatIndices.add(u.itemIndex));
      runFullAudit(false, false);
    });
    if (q('caDismissUnrevBtn')) q('caDismissUnrevBtn').addEventListener('click', () => { state.dismissUnrev = true; render(); });
    if (q('caDupToggle')) q('caDupToggle').addEventListener('change', (e) => {
      state.excludeExactDups = e.target.checked;
      runFullAudit(false, false);
    });

    // Columns editor
    rootEl.querySelectorAll('[data-col-inc]').forEach(chk => chk.addEventListener('change', () => {
      const c = Number(chk.dataset.colInc);
      if (chk.checked) state.excludedCols.delete(c);
      else state.excludedCols.add(c);
    }));
    rootEl.querySelectorAll('[data-col-rev]').forEach(btn => btn.addEventListener('click', () => {
      const j = Number(btn.dataset.colRev);
      if (state.reverseMatIndices.has(j)) state.reverseMatIndices.delete(j);
      else state.reverseMatIndices.add(j);
      render();
    }));
    if (q('caUnipolarChk')) q('caUnipolarChk').addEventListener('change', (e) => {
      state.unipolarOverride = e.target.checked;
    });
    if (q('caApplyColsBtn')) q('caApplyColsBtn').addEventListener('click', () => {
      state.showColsPanel = false;
      runFullAudit(true, false);
    });

    // Tiers, Filters, Row manual override & pagination
    rootEl.querySelectorAll('[data-tier]').forEach(btn => btn.addEventListener('click', () => {
      state.tier = btn.dataset.tier; state.manualKeep.clear(); state.inspectorPage = 0; render();
    }));
    rootEl.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
      state.filterMode = btn.dataset.filter; state.inspectorPage = 0; render();
    }));
    rootEl.querySelectorAll('[data-page-dir]').forEach(btn => btn.addEventListener('click', () => {
      state.inspectorPage = Math.max(0, state.inspectorPage + Number(btn.dataset.pageDir || 0));
      render();
    }));
    rootEl.querySelectorAll('[data-row-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const ri = Number(btn.dataset.rowToggle);
      const mask = getActiveKeepMask();
      state.manualKeep.set(ri, mask[ri] === 1 ? 0 : 1);
      render();
    }));

    // Export options
    if (q('caOptShorten')) q('caOptShorten').addEventListener('change', (e) => { state.shortenHeaders = e.target.checked; });
    if (q('caOptRev')) q('caOptRev').addEventListener('change', (e) => { state.revAppend = e.target.checked; });
    if (q('caOptPii')) q('caOptPii').addEventListener('change', (e) => { state.excludePii = e.target.checked; });
    if (q('caOptMultiSplit')) q('caOptMultiSplit').addEventListener('change', (e) => { state.splitMultiSelect = e.target.checked; });
    if (q('caOptRecodeOnly')) q('caOptRecodeOnly').addEventListener('change', (e) => { state.recodeOnly = e.target.checked; });

    // Downloads & Copies
    if (q('caDlXlsxBtn')) q('caDlXlsxBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const res = await bridge.call('EXPORT_XLSX', {
          manualOverrides: Array.from(state.manualKeep.entries()),
          options: {
            locale,
            tier: state.tier,
            cleanOnly: !state.recodeOnly,
            shortenHeaders: state.shortenHeaders,
            excludePii: state.excludePii,
            splitMultiSelect: state.splitMultiSelect,
            reverseExportMode: state.revAppend ? 'append' : 'none',
            includeSubscaleScores: state.revAppend
          }
        });
        downloadBlob(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${getBaseName()}_${t.fileXlsxSuffix}`);
      } finally { btn.disabled = false; }
    });

    if (q('caDlCsvBtn')) q('caDlCsvBtn').addEventListener('click', async () => {
      const res = await bridge.call('EXPORT_CSV', {
        manualOverrides: Array.from(state.manualKeep.entries()),
        options: {
          mode: 'clean_numeric',
          locale,
          tier: state.tier,
          cleanOnly: !state.recodeOnly,
          shortenHeaders: state.shortenHeaders,
          excludePii: state.excludePii,
          splitMultiSelect: state.splitMultiSelect,
          reverseExportMode: state.revAppend ? 'append' : 'none',
          includeSubscaleScores: state.revAppend
        }
      });
      downloadBlob(new Blob([res.text], { type: 'text/csv;charset=utf-8' }), `${getBaseName()}_${t.fileCsvSuffix}`);
    });

    if (q('caOpenStudioBtn')) q('caOpenStudioBtn').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const res = await bridge.call('EXPORT_CSV', {
          manualOverrides: Array.from(state.manualKeep.entries()),
          options: {
            mode: 'clean_numeric',
            locale,
            tier: state.tier,
            cleanOnly: !state.recodeOnly,
            shortenHeaders: state.shortenHeaders,
            excludePii: state.excludePii,
            splitMultiSelect: state.splitMultiSelect,
            reverseExportMode: state.revAppend ? 'append' : 'none',
            includeSubscaleScores: true
          }
        });
        const parsed = parseSimpleCsvForStudio(res.text);
        if (parsed && typeof sessionStorage !== 'undefined') {
          const payload = JSON.stringify({
            columns: parsed.columns,
            grid: parsed.grid,
            meta: { source: 'cleaner_bridge', bivecProfile: 'careless_clean', fileName: `${getBaseName()}_limpio.csv` }
          });
          if (payload.length <= 4200000) sessionStorage.setItem('bivec:studio_user_file', payload);
        }
        state.isRealFile = false;
        const target = locale === 'en' ? '/en/tools/table-1-generator/' : (locale === 'pt' ? '/pt/ferramentas/tabela-1-clinica/' : locale === 'fr' ? '/fr/outils/generateur-tableau-1/' : '/herramientas/tabla-1-clinica/');
        location.href = target;
      } finally { btn.disabled = false; }
    });

    if (q('caDlWordBtn')) q('caDlWordBtn').addEventListener('click', () => {
      const sens = state.audit.sensitivity[state.tier];
      const counts = getTierCounts();
      const prosePack = state.audit.texts[state.tier];
      const meth = locale === 'pt' && prosePack.abnt ? prosePack.abnt : prosePack.apa7;
      const isMultiOm = (sc) => Number.isFinite(sc?.omegaClean) && Number.isFinite(sc?.alphaClean) && sc.omegaClean < 0.25 && (sc.alphaClean - sc.omegaClean) > 0.35;
      const hdrs = [t.thScale, 'N', t.thMean, t.thAlpha, t.thOmega];
      const rows = sens.scales.map(sc => [
        sc.name === 'Full_Scale' ? (locale === 'en' ? 'Full scale' : (locale === 'pt' ? 'Escala geral' : locale === 'fr' ? 'Échelle complète' : 'Escala general')) : sc.name,
        `${sens.nRaw} -> ${counts.nClean}`,
        `${fmtLocaleNum(sc.meanRaw, 2, locale)} (${fmtLocaleNum(sc.sdRaw, 2, locale)}) -> ${fmtLocaleNum(sc.meanClean, 2, locale)} (${fmtLocaleNum(sc.sdClean, 2, locale)})`,
        `${fmtLocaleNum(sc.alphaRaw, 3, locale)} -> ${fmtLocaleNum(sc.alphaClean, 3, locale)}`,
        isMultiOm(sc) ? 'N/A (multidim.)' : `${fmtLocaleNum(sc.omegaRaw, 3, locale)} -> ${fmtLocaleNum(sc.omegaClean, 3, locale)}`
      ]);
      const cleanApaNote = t.apaTableNote || (locale === 'en'
        ? 'Note. Descriptive statistics and internal consistency before and after convergent multi-indicator data-quality screening (Ward & Meade, 2023).'
        : (locale === 'pt'
          ? 'Nota. Estatísticas descritivas e consistência interna antes e depois da triagem convergente multi-indicador (Ward & Meade, 2023).'
          : locale === 'fr' ? 'Note. Statistiques descriptives et cohérence interne avant et après le contrôle multi-indicateurs (Ward et Meade, 2023).' : 'Nota. Comparación de estadísticos descriptivos y consistencia interna entre la muestra bruta y la depurada mediante criterios convergentes multi-indicador (Ward y Meade, 2023).'));
      const docxBytes = buildApa7SensitivityDocx({
        locale,
        tier: state.tier,
        tableTitle: locale === 'en' ? 'Reliability and Descriptive Statistics Before and After Data-Quality Screening' : (locale === 'pt' ? 'Fiabilidade e Estatísticas Descritivas Antes e Depois da Limpeza de Dados' : locale === 'fr' ? 'Fidélité et statistiques descriptives avant et après le nettoyage' : 'Fiabilidad y Estadísticos Descriptivos Antes y Después de la Depuración'),
        tableHeaders: hdrs,
        tableRows: rows,
        methodsText: meth,
        noteText: cleanApaNote,
        sha256: state.dataset?.sha256
      });
      downloadBlob(new Blob([docxBytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `${getBaseName()}_${t.fileDocxSuffix}`);
    });

    const copyProse = (btn) => {
      const pack = state.audit.texts[state.tier];
      const txt = pack[state.proseTab] || pack.apa7;
      copyTextSafe(txt, btn, t.copied);
    };
    if (q('caQuickCopyBtn')) q('caQuickCopyBtn').addEventListener('click', (e) => copyProse(e.currentTarget));
    if (q('caCopyProseBtn')) q('caCopyProseBtn').addEventListener('click', (e) => copyProse(e.currentTarget));

    if (q('caAcadDetails')) q('caAcadDetails').addEventListener('toggle', (e) => {
      state.acadOpen = e.currentTarget.open;
    });

    rootEl.querySelectorAll('.ca-help-btn').forEach(btn => btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const wrap = btn.closest('.ca-help');
      const wasOpen = wrap.classList.contains('is-open');
      rootEl.querySelectorAll('.ca-help.is-open').forEach(el => {
        el.classList.remove('is-open');
        const b = el.querySelector('.ca-help-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        wrap.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    }));

    rootEl.querySelectorAll('[data-prose]').forEach(btn => btn.addEventListener('click', () => {
      state.acadOpen = true;
      state.proseTab = btn.dataset.prose; render();
    }));

    if (q('caBootBtn')) q('caBootBtn').addEventListener('click', () => {
      state.acadOpen = true;
      runFullAudit(false, true);
    });

    // Technical drawer
    if (q('caTechStrat')) q('caTechStrat').addEventListener('change', (e) => { state.stratifyByGroup = e.target.checked; runFullAudit(false, false); });
    if (q('caTechRand')) q('caTechRand').addEventListener('change', (e) => { state.itemOrderRandomized = e.target.checked; runFullAudit(false, false); });
    if (q('caTechExp')) q('caTechExp').addEventListener('change', (e) => { state.experimentalArm = e.target.checked; runFullAudit(false, false); });

    if (q('caDlRBtn')) q('caDlRBtn').addEventListener('click', async () => {
      const res = await bridge.call('EXPORT_R', { fileName: `${getBaseName()}_BIVEC_Numeric_Audit.csv` });
      downloadBlob(new Blob([res.text], { type: 'text/plain;charset=utf-8' }), `${getBaseName()}_CarelessAudit.R`);
    });
    if (q('caDlJsonBtn')) q('caDlJsonBtn').addEventListener('click', async () => {
      const res = await bridge.call('EXPORT_MANIFEST', {});
      downloadBlob(new Blob([res.text], { type: 'application/json;charset=utf-8' }), `${getBaseName()}_CarelessAudit_Manifest.json`);
    });
    if (q('caDlRawCsvBtn')) q('caDlRawCsvBtn').addEventListener('click', async () => {
      const res = await bridge.call('EXPORT_CSV', {
        manualOverrides: Array.from(state.manualKeep.entries()),
        options: { mode: 'numeric_audit', locale, tier: state.tier }
      });
      downloadBlob(new Blob([res.text], { type: 'text/csv;charset=utf-8' }), `${getBaseName()}_BIVEC_Numeric_Audit.csv`);
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ca-help')) {
      rootEl.querySelectorAll('.ca-help.is-open').forEach(el => {
        el.classList.remove('is-open');
        const b = el.querySelector('.ca-help-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      rootEl.querySelectorAll('.ca-help.is-open').forEach(el => {
        el.classList.remove('is-open');
        const b = el.querySelector('.ca-help-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  });
  window.addEventListener('beforeunload', (e) => {
    if (state.isRealFile && state.dataset && state.screen === 2) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  render();
}

// Auto-mount on DOM ready
const autoMount = () => {
  const el = document.getElementById('caApp');
  if (el) mountCarelessCleaner(el);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
else autoMount();

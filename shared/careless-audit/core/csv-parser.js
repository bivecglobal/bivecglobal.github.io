/**
 * Universal Global Survey Parser & Platform-Aware Schema Gatekeeper.
 * Handles: Qualtrics (3-row headers, UTF-16LE, Status/Finished), Google Forms (ES/EN/PT text Likert,
 * checkboxes, no duration), MS Forms (overwritten/negative start times), REDCap (-99/NI sentinels,
 * ___1 binary checkbox dummies), KoBoToolbox (end-start vs _submission_time, clock skew),
 * LimeSurvey/SurveyMonkey (merged 2-row headers), European ;/, CSVs, UTF-8 BOM, Windows-1252,
 * Excel formula errors (#N/A), duplicate headers, prototype-pollution safe Maps.
 */

import { parseXlsx } from './zip-ooxml.js?v=5';

const EXCEL_ERROR_RE = /^#(N\/A|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|NULL!)$/i;
const MISSING_TOKENS = new Set([
  '', 'na', 'n/a', 'n.a.', 'null', '#null!', 'sysmis', 'none', 'nan', 'ni', 'unk', 'unknown',
  '.', '-', '--', 'missing', '-oth-', 'refused', 'dk',
  // EN non-substantive refusals
  'prefer not to answer', 'prefer not to say', 'decline to answer', 'rather not say',
  "don't know", 'do not know', 'not applicable', 'no opinion',
  // ES
  'prefiero no responder', 'prefiero no contestar', 'no aplica', 'no aplicable', 'no corresponde',
  'no sé', 'no se', 'ns/nc', 'no sabe / no contesta', 'sin respuesta',
  // PT
  'prefiro não responder', 'prefiro nao responder', 'não se aplica', 'nao se aplica',
  'não aplicável', 'nao aplicavel', 'não sei', 'nao sei', 'sem resposta',
  // ID
  'tidak tahu', 'memilih tidak menjawab', 'tidak menjawab', 'tidak relevan', 'tidak berlaku',
  // DE
  'keine angabe', 'k. a.', 'k.a.', 'weiß nicht', 'weiss nicht',
  'kann ich nicht beurteilen', 'kann ich nicht sagen', 'nicht zutreffend', 'nicht relevant'
]);
const SENTINEL_NUMERIC_MISSING = new Set([-99, -98, -88, -77, -66, -55, -999, -9999, 998, 999, 9998, 9999]);

// Canonical multilingual Likert dictionaries (ES / EN / PT / ID / DE — strict 4, 5, 6, 7-pt separation!)
// Note: 7-point & 6-point lexicons are checked cleanly without collapsing into 5-point maps!
const LIKERT_LEXICONS = [
  // --- 7-POINT AGREEMENT (must be checked BEFORE 5-point so "somewhat/algo/parcialmente" NEVER collapses!) ---
  {
    name: 'agreement_7_en_es_pt',
    k: 7,
    requireDistinguishing: true,
    map: new Map([
      ['strongly disagree', 1], ['completely disagree', 1], ['totally disagree', 1],
      ['totalmente en desacuerdo', 1], ['totalmente desacuerdo', 1], ['en total desacuerdo', 1], ['completamente en desacuerdo', 1], ['en completo desacuerdo', 1], ['muy en desacuerdo', 1], ['muy desacuerdo', 1],
      ['discordo totalmente', 1], ['discordo completamente', 1], ['discordo fortemente', 1], ['discordo plenamente', 1],
      ['disagree', 2], ['moderately disagree', 2], ['en desacuerdo', 2], ['discordo', 2], ['discordo moderadamente', 2],
      ['somewhat disagree', 3], ['slightly disagree', 3], ['algo en desacuerdo', 3], ['poco en desacuerdo', 3], ['parcialmente en desacuerdo', 3],
      ['discordo parcialmente', 3], ['discordo levemente', 3], ['discordo um pouco', 3],
      ['neither agree nor disagree', 4], ['neither agree or disagree', 4], ['neutral', 4], ['undecided', 4],
      ['ni de acuerdo ni en desacuerdo', 4], ['ni acuerdo ni desacuerdo', 4], ['indeciso', 4], ['indiferente', 4],
      ['nem concordo nem discordo', 4], ['neutro', 4],
      ['somewhat agree', 5], ['slightly agree', 5], ['algo de acuerdo', 5], ['parcialmente de acuerdo', 5], ['medianamente de acuerdo', 5],
      ['concordo parcialmente', 5], ['concordo levemente', 5], ['concordo um pouco', 5],
      ['agree', 6], ['moderately agree', 6], ['de acuerdo', 6], ['bastante de acuerdo', 6], ['concordo', 6], ['concordo moderadamente', 6],
      ['strongly agree', 7], ['completely agree', 7], ['totally agree', 7],
      ['totalmente de acuerdo', 7], ['completamente de acuerdo', 7], ['muy de acuerdo', 7], ['de acuerdo totalmente', 7],
      ['concordo totalmente', 7], ['concordo completamente', 7], ['concordo fortemente', 7], ['concordo plenamente', 7]
    ])
  },
  // --- FRANCÉS ---
  {
    name: 'agreement_7_fr',
    k: 7,
    requireDistinguishing: true,
    map: new Map([
      ["pas du tout d'accord", 1], ["tout à fait en désaccord", 1], ["totalement en désaccord", 1], ["fortement en désaccord", 1], ["pas d'accord", 2], ["en désaccord", 2], ["plutôt pas d'accord", 3], ["plutôt en désaccord", 3], ["un peu en désaccord", 3], ["légèrement en désaccord", 3], ["ni d'accord ni pas d'accord", 4], ["ni d'accord, ni pas d'accord", 4], ["ni en accord ni en désaccord", 4], ["ni d'accord ni en désaccord", 4], ["neutre", 4], ["sans opinion", 4], ["plutôt d'accord", 5], ["plutôt en accord", 5], ["un peu en accord", 5], ["un peu d'accord", 5], ["légèrement en accord", 5], ["d'accord", 6], ["en accord", 6], ["tout à fait d'accord", 7], ["tout à fait en accord", 7], ["totalement d'accord", 7], ["fortement d'accord", 7], ["fortement en accord", 7]
    ])
  },
  {
    name: 'agreement_6_fr',
    k: 6,
    requireDistinguishing: true,
    noMidpoint: true,
    map: new Map([
      ["pas du tout d'accord", 1], ["tout à fait en désaccord", 1], ["totalement en désaccord", 1], ["fortement en désaccord", 1], ["pas d'accord", 2], ["en désaccord", 2], ["plutôt pas d'accord", 3], ["plutôt en désaccord", 3], ["un peu en désaccord", 3], ["légèrement en désaccord", 3], ["plutôt d'accord", 4], ["plutôt en accord", 4], ["un peu en accord", 4], ["un peu d'accord", 4], ["légèrement en accord", 4], ["d'accord", 5], ["en accord", 5], ["tout à fait d'accord", 6], ["tout à fait en accord", 6], ["totalement d'accord", 6], ["fortement d'accord", 6], ["fortement en accord", 6]
    ])
  },
  // --- 7-POINT TIPI (Gosling et al. Ten-Item Personality Inventory / Westwood 2025) ---
  {
    name: 'tipi_7_en',
    k: 7,
    requireDistinguishing: true,
    map: new Map([
      ['disagree strongly', 1],
      ['disagree moderately', 2],
      ['disagree a little', 3],
      ['neither agree nor disagree', 4], ['neither agree or disagree', 4], ['neutral', 4],
      ['agree a little', 5],
      ['agree moderately', 6],
      ['agree strongly', 7]
    ])
  },
  {
    name: 'agreement_7_de',
    k: 7,
    requireDistinguishing: true,
    map: new Map([
      ['stimme überhaupt nicht zu', 1], ['stimme ueberhaupt nicht zu', 1], ['stimme gar nicht zu', 1], ['stimme ganz und gar nicht zu', 1], ['lehne voll und ganz ab', 1],
      ['stimme nicht zu', 2], ['lehne ab', 2],
      ['stimme eher nicht zu', 3], ['lehne eher ab', 3],
      ['teils/teils', 4], ['weder noch', 4], ['neutral', 4], ['unentschieden', 4],
      ['stimme eher zu', 5],
      ['stimme zu', 6],
      ['stimme voll und ganz zu', 7], ['stimme völlig zu', 7], ['stimme voll zu', 7], ['stimme ganz zu', 7]
    ])
  },
  {
    name: 'agreement_7_id',
    k: 7,
    requireDistinguishing: true,
    map: new Map([
      ['sangat tidak setuju', 1],
      ['tidak setuju', 2],
      ['agak tidak setuju', 3], ['cukup tidak setuju', 3], ['kurang setuju', 3],
      ['netral', 4], ['ragu-ragu', 4], ['ragu ragu', 4],
      ['agak setuju', 5], ['cukup setuju', 5],
      ['setuju', 6],
      ['sangat setuju', 7]
    ])
  },
  // --- 6-POINT EVEN AGREEMENT (forced choice, zero phantom midpoint!) ---
  {
    name: 'agreement_6_en_es_pt_de',
    k: 6,
    requireDistinguishing: true,
    noMidpoint: true,
    map: new Map([
      ['strongly disagree', 1], ['totalmente en desacuerdo', 1], ['totalmente desacuerdo', 1], ['discordo totalmente', 1], ['stimme überhaupt nicht zu', 1], ['stimme gar nicht zu', 1],
      ['disagree', 2], ['en desacuerdo', 2], ['discordo', 2], ['stimme nicht zu', 2], ['stimme überwiegend nicht zu', 2],
      ['somewhat disagree', 3], ['slightly disagree', 3], ['algo en desacuerdo', 3], ['discordo parcialmente', 3], ['stimme eher nicht zu', 3], ['stimme kaum zu', 3],
      ['somewhat agree', 4], ['slightly agree', 4], ['algo de acuerdo', 4], ['concordo parcialmente', 4], ['stimme eher zu', 4], ['stimme teilweise zu', 4],
      ['agree', 5], ['de acuerdo', 5], ['concordo', 5], ['stimme zu', 5], ['stimme weitgehend zu', 5], ['stimme überwiegend zu', 5],
      ['strongly agree', 6], ['totalmente de acuerdo', 6], ['concordo totalmente', 6], ['stimme voll und ganz zu', 6], ['stimme völlig zu', 6], ['stimme voll zu', 6]
    ])
  },
  // --- 4-POINT EVEN AGREEMENT (forced choice — checked before 5-pt when NO neutral label exists!) ---
  {
    name: 'agreement_4_fr',
    k: 4,
    noMidpoint: true,
    map: new Map([
      ["pas du tout d'accord", 1], ["tout à fait en désaccord", 1], ["totalement en désaccord", 1], ["fortement en désaccord", 1], ["pas d'accord", 2], ["en désaccord", 2], ["plutôt pas d'accord", 2], ["plutôt en désaccord", 2], ["un peu en désaccord", 2], ["légèrement en désaccord", 2], ["plutôt d'accord", 3], ["plutôt en accord", 3], ["un peu en accord", 3], ["un peu d'accord", 3], ["légèrement en accord", 3], ["d'accord", 3], ["en accord", 3], ["tout à fait d'accord", 4], ["tout à fait en accord", 4], ["totalement d'accord", 4], ["fortement d'accord", 4], ["fortement en accord", 4]
    ])
  },
  {
    name: 'agreement_4_multilang',
    k: 4,
    noMidpoint: true,
    map: new Map([
      ['strongly disagree', 1], ['completely disagree', 1], ['totalmente en desacuerdo', 1], ['totalmente desacuerdo', 1], ['en total desacuerdo', 1], ['muy en desacuerdo', 1],
      ['discordo totalmente', 1], ['discordo plenamente', 1], ['sangat tidak setuju', 1],
      ['stimme überhaupt nicht zu', 1], ['stimme gar nicht zu', 1], ['lehne voll und ganz ab', 1],
      ['disagree', 2], ['en desacuerdo', 2], ['discordo', 2], ['tidak setuju', 2], ['kurang setuju', 2],
      ['stimme eher nicht zu', 2], ['stimme nicht zu', 2], ['lehne eher ab', 2],
      ['agree', 3], ['de acuerdo', 3], ['concordo', 3], ['setuju', 3], ['cukup setuju', 3],
      ['stimme eher zu', 3], ['stimme zu', 3],
      ['strongly agree', 4], ['completely agree', 4], ['totalmente de acuerdo', 4], ['muy de acuerdo', 4],
      ['concordo totalmente', 4], ['concordo plenamente', 4], ['sangat setuju', 4],
      ['stimme voll und ganz zu', 4], ['stimme völlig zu', 4], ['stimme voll zu', 4]
    ])
  },
  // --- 5-POINT AGREEMENT (ES / EN / PT / ID / DE) ---
  {
    name: 'agreement_5_fr',
    k: 5,
    map: new Map([
      ["pas du tout d'accord", 1], ["tout à fait en désaccord", 1], ["totalement en désaccord", 1], ["fortement en désaccord", 1], ["pas d'accord", 2], ["en désaccord", 2], ["plutôt pas d'accord", 2], ["plutôt en désaccord", 2], ["un peu en désaccord", 2], ["légèrement en désaccord", 2], ["ni d'accord ni pas d'accord", 3], ["ni d'accord, ni pas d'accord", 3], ["ni en accord ni en désaccord", 3], ["ni d'accord ni en désaccord", 3], ["neutre", 3], ["sans opinion", 3], ["plutôt d'accord", 4], ["plutôt en accord", 4], ["un peu en accord", 4], ["un peu d'accord", 4], ["légèrement en accord", 4], ["d'accord", 4], ["en accord", 4], ["tout à fait d'accord", 5], ["tout à fait en accord", 5], ["totalement d'accord", 5], ["fortement d'accord", 5], ["fortement en accord", 5]
    ])
  },
  {
    name: 'agreement_5_es',
    k: 5,
    map: new Map([
      ['totalmente en desacuerdo', 1], ['totalmente desacuerdo', 1], ['en total desacuerdo', 1], ['muy en desacuerdo', 1], ['muy desacuerdo', 1], ['completamente en desacuerdo', 1], ['en completo desacuerdo', 1], ['en desacuerdo totalmente', 1],
      ['en desacuerdo', 2], ['algo en desacuerdo', 2], ['poco de acuerdo', 2], ['parcialmente en desacuerdo', 2],
      ['ni de acuerdo ni en desacuerdo', 3], ['ni acuerdo ni desacuerdo', 3], ['neutral', 3], ['indeciso', 3], ['indiferente', 3],
      ['de acuerdo', 4], ['algo de acuerdo', 4], ['bastante de acuerdo', 4], ['parcialmente de acuerdo', 4],
      ['totalmente de acuerdo', 5], ['muy de acuerdo', 5], ['completamente de acuerdo', 5], ['de acuerdo totalmente', 5]
    ])
  },
  {
    name: 'agreement_5_en',
    k: 5,
    map: new Map([
      ['strongly disagree', 1], ['completely disagree', 1], ['totally disagree', 1],
      ['disagree', 2], ['somewhat disagree', 2],
      ['neither agree nor disagree', 3], ['neither agree or disagree', 3], ['neutral', 3], ['undecided', 3],
      ['agree', 4], ['somewhat agree', 4],
      ['strongly agree', 5], ['completely agree', 5], ['totally agree', 5]
    ])
  },
  {
    name: 'agreement_5_pt',
    k: 5,
    map: new Map([
      ['discordo totalmente', 1], ['discordo completamente', 1], ['discordo fortemente', 1], ['discordo plenamente', 1], ['totalmente em desacordo', 1],
      ['discordo', 2], ['discordo parcialmente', 2], ['em desacordo', 2],
      ['nem concordo nem discordo', 3], ['neutro', 3], ['indiferente', 3],
      ['concordo', 4], ['concordo parcialmente', 4], ['de acordo', 4],
      ['concordo totalmente', 5], ['concordo completamente', 5], ['concordo fortemente', 5], ['concordo plenamente', 5], ['totalmente de acordo', 5]
    ])
  },
  {
    name: 'agreement_5_id',
    k: 5,
    map: new Map([
      ['sangat tidak setuju', 1],
      ['tidak setuju', 2], ['kurang setuju', 2],
      ['netral', 3], ['ragu-ragu', 3], ['ragu ragu', 3], ['cukup setuju', 3], ['biasa saja', 3],
      ['setuju', 4],
      ['sangat setuju', 5]
    ])
  },
  {
    name: 'agreement_5_de',
    k: 5,
    map: new Map([
      ['stimme überhaupt nicht zu', 1], ['stimme gar nicht zu', 1], ['stimme ganz und gar nicht zu', 1], ['lehne voll und ganz ab', 1],
      ['stimme eher nicht zu', 2], ['stimme nicht zu', 2], ['lehne eher ab', 2], ['lehne ab', 2],
      ['teils/teils', 3], ['weder noch', 3], ['neutral', 3], ['unentschieden', 3], ['stimme teilweise zu', 3],
      ['stimme eher zu', 4], ['stimme zu', 4], ['stimme überwiegend zu', 4],
      ['stimme voll und ganz zu', 5], ['stimme völlig zu', 5], ['stimme voll zu', 5], ['stimme ganz zu', 5]
    ])
  },
  // --- ID / DE / ES / EN / PT OTHER STANDARD ACADEMIC & THESIS SCALES ---
  {
    name: 'agreement_abbr_5_id',
    k: 5,
    requireAllMatch: true,
    requireEndpoints: ['sts', 'ss'],
    map: new Map([['sts', 1], ['ts', 2], ['ks', 2], ['n', 3], ['r', 3], ['rr', 3], ['rg', 3], ['cs', 3], ['s', 4], ['ss', 5]])
  },
  {
    name: 'agreement_abbr_4_id',
    k: 4,
    noMidpoint: true,
    requireAllMatch: true,
    requireEndpoints: ['sts', 'ss'],
    map: new Map([['sts', 1], ['ts', 2], ['ks', 2], ['s', 3], ['cs', 3], ['ss', 4]])
  },
  {
    name: 'suitability_4_id',
    k: 4,
    noMidpoint: true,
    map: new Map([['sangat tidak sesuai', 1], ['tidak sesuai', 2], ['kurang sesuai', 2], ['sesuai', 3], ['cukup sesuai', 3], ['sangat sesuai', 4]])
  },
  {
    name: 'suitability_5_id',
    k: 5,
    map: new Map([['sangat tidak sesuai', 1], ['tidak sesuai', 2], ['kurang sesuai', 2], ['netral', 3], ['ragu-ragu', 3], ['cukup sesuai', 3], ['sesuai', 4], ['sangat sesuai', 5]])
  },
  {
    name: 'characteristic_5_en_es_pt',
    k: 5,
    map: new Map([
      ['extremely uncharacteristic', 1], ['very uncharacteristic', 1], ['nada característico', 1], ['nada caracteristico', 1], ['muito pouco característico', 1],
      ['somewhat uncharacteristic', 2], ['poco característico', 2], ['poco caracteristico', 2], ['pouco característico', 2],
      ['uncertain', 3], ['neutral', 3], ['neutro', 3], ['indeciso', 3],
      ['somewhat characteristic', 4], ['algo característico', 4], ['algo caracteristico', 4], ['moderadamente característico', 4],
      ['extremely characteristic', 5], ['very characteristic', 5], ['muy característico', 5], ['muy caracteristico', 5], ['muito característico', 5]
    ])
  },
  {
    name: 'truthfulness_5_de',
    k: 5,
    map: new Map([
      ['trifft gar nicht zu', 1], ['trifft überhaupt nicht zu', 1],
      ['trifft eher nicht zu', 2], ['trifft weniger zu', 2], ['trifft nicht zu', 2],
      ['teils/teils', 3], ['trifft teilweise zu', 3], ['weder noch', 3],
      ['trifft eher zu', 4], ['trifft überwiegend zu', 4],
      ['trifft voll und ganz zu', 5], ['trifft völlig zu', 5], ['trifft voll zu', 5]
    ])
  },
  {
    name: 'truth_5_es_en_pt',
    k: 5,
    map: new Map([
      ['totalmente falso', 1], ['completamente falso', 1], ['definitely false', 1], ['completely false', 1],
      ['mayormente falso', 2], ['falso', 2], ['poco verdadero', 2], ['mostly false', 2], ['false', 2], ['quase sempre falso', 2],
      ['ni verdadero ni falso', 3], ['neither true nor false', 3], ['nem verdadeiro nem falso', 3], ['neutral', 3], ['neutro', 3], ['unsure', 3], ['no estoy seguro', 3],
      ['mayormente verdadero', 4], ['verdadero', 4], ['algo verdadero', 4], ['mostly true', 4], ['true', 4], ['quase sempre verdadeiro', 4], ['verdadeiro', 4],
      ['totalmente verdadero', 5], ['completamente verdadero', 5], ['definitely true', 5], ['completely true', 5], ['totalmente verdadeiro', 5], ['completamente verdadeiro', 5]
    ])
  },
  {
    name: 'frequency_5_multilang',
    k: 5,
    map: new Map([
      ['jamais', 1], ['presque jamais', 2], ['rarement', 2], ['parfois', 3], ['quelquefois', 3], ['de temps en temps', 3], ['souvent', 4], ['presque toujours', 4], ['fréquemment', 4], ['toujours', 5], ['très souvent', 5],
      ['nunca', 1], ['never', 1], ['tidak pernah', 1], ['nie', 1], ['niemals', 1],
      ['casi nunca', 2], ['rara vez', 2], ['raramente', 2], ['rarely', 2], ['seldom', 2], ['almost never', 2], ['quase nunca', 2], ['jarang', 2], ['selten', 2], ['fast nie', 2],
      ['a veces', 3], ['algunas veces', 3], ['sometimes', 3], ['occasionally', 3], ['às vezes', 3], ['as vezes', 3], ['algumas vezes', 3], ['kadang-kadang', 3], ['kadang kadang', 3], ['terkadang', 3], ['manchmal', 3], ['gelegentlich', 3],
      ['casi siempre', 4], ['frecuentemente', 4], ['con frecuencia', 4], ['a menudo', 4], ['often', 4], ['frequently', 4], ['almost always', 4], ['quase sempre', 4], ['frequentemente', 4], ['muitas vezes', 4], ['sering', 4], ['oft', 4], ['häufig', 4],
      ['siempre', 5], ['always', 5], ['sempre', 5], ['selalu', 5], ['sangat sering', 5], ['immer', 5], ['sehr oft', 5], ['fast immer', 5]
    ])
  },
  {
    name: 'satisfaction_5_multilang',
    k: 5,
    map: new Map([
      ['très insatisfait', 1], ['pas du tout satisfait', 1], ['insatisfait', 2], ['plutôt insatisfait', 2], ['peu satisfait', 2], ['ni satisfait ni insatisfait', 3], ['neutre', 3], ['satisfait', 4], ['plutôt satisfait', 4], ['très satisfait', 5], ['tout à fait satisfait', 5],
      ['muy insatisfecho', 1], ['very dissatisfied', 1], ['extremely dissatisfied', 1], ['muito insatisfeito', 1], ['sangat tidak puas', 1], ['sehr unzufrieden', 1],
      ['insatisfecho', 2], ['dissatisfied', 2], ['insatisfeito', 2], ['tidak puas', 2], ['kurang puas', 2], ['unzufrieden', 2], ['eher unzufrieden', 2],
      ['ni satisfecho ni insatisfecho', 3], ['neither satisfied nor dissatisfied', 3], ['nem satisfeito nem insatisfeito', 3], ['neutral', 3], ['neutro', 3], ['netral', 3], ['teils/teils', 3], ['cukup puas', 3],
      ['satisfecho', 4], ['satisfied', 4], ['satisfeito', 4], ['puas', 4], ['zufrieden', 4], ['eher zufrieden', 4],
      ['muy satisfecho', 5], ['very satisfied', 5], ['extremely satisfied', 5], ['muito satisfeito', 5], ['sangat puas', 5], ['sehr zufrieden', 5]
    ])
  },
  {
    name: 'quality_5_multilang',
    k: 5,
    map: new Map([
      ['très mauvais', 1], ['mauvais', 2], ['moyen', 3], ['passable', 3], ['bon', 4], ['très bon', 5],
      ['pésimo', 1], ['muy malo', 1], ['very poor', 1], ['terrible', 1], ['péssimo', 1], ['muito ruim', 1], ['sehr schlecht', 1], ['sangat buruk', 1],
      ['malo', 2], ['poor', 2], ['bad', 2], ['ruim', 2], ['schlecht', 2], ['buruk', 2],
      ['regular', 3], ['aceptable', 3], ['fair', 3], ['average', 3], ['razoável', 3], ['médio', 3], ['mittelmäßig', 3], ['cukup', 3],
      ['bueno', 4], ['good', 4], ['bom', 4], ['gut', 4], ['baik', 4],
      ['excelente', 5], ['muy bueno', 5], ['excellent', 5], ['very good', 5], ['ótimo', 5], ['muito bom', 5], ['sehr gut', 5], ['sangat baik', 5]
    ])
  },
  {
    name: 'probability_5_multilang',
    k: 5,
    map: new Map([
      ['très improbable', 1], ['pas du tout probable', 1], ['peu probable', 2], ['neutre', 3], ['ni probable ni improbable', 3], ['plutôt probable', 4], ['très probable', 5],
      ['nada probable', 1], ['muy improbable', 1], ['very unlikely', 1], ['extremely unlikely', 1], ['nada provável', 1], ['muito improvável', 1], ['sehr unwahrscheinlich', 1], ['sangat tidak mungkin', 1],
      ['poco probable', 2], ['improbable', 2], ['unlikely', 2], ['somewhat unlikely', 2], ['pouco provável', 2], ['improvável', 2], ['unwahrscheinlich', 2], ['eher unwahrscheinlich', 2], ['tidak mungkin', 2],
      ['neutral', 3], ['neutro', 3], ['indeciso', 3], ['neither likely nor unlikely', 3], ['nem provável nem improvável', 3], ['teils/teils', 3], ['netral', 3], ['mungkin', 3],
      ['probable', 4], ['algo probable', 4], ['likely', 4], ['somewhat likely', 4], ['provável', 4], ['wahrscheinlich', 4], ['eher wahrscheinlich', 4], ['cukup mungkin', 4],
      ['muy probable', 5], ['totalmente probable', 5], ['very likely', 5], ['extremely likely', 5], ['muito provável', 5], ['sehr wahrscheinlich', 5], ['sangat mungkin', 5]
    ])
  },
  {
    name: 'importance_5_multilang',
    k: 5,
    map: new Map([
      ['pas du tout important', 1], ['peu important', 2], ['moyennement important', 3], ['assez important', 3], ['neutre', 3], ['très important', 5], ['extrêmement important', 5],
      ['nada importante', 1], ['sin importancia', 1], ['not at all important', 1], ['unimportant', 1], ['gar nicht wichtig', 1], ['überhaupt nicht wichtig', 1], ['sangat tidak penting', 1],
      ['poco importante', 2], ['slightly important', 2], ['somewhat unimportant', 2], ['pouco importante', 2], ['weniger wichtig', 2], ['kurang penting', 2],
      ['moderadamente importante', 3], ['algo importante', 3], ['moderately important', 3], ['neutral', 3], ['neutro', 3], ['razoavelmente importante', 3], ['teils/teils', 3], ['cukup penting', 3],
      ['importante', 4], ['bastante importante', 4], ['important', 4], ['wichtig', 4], ['penting', 4],
      ['muy importante', 5], ['sumamente importante', 5], ['extremadamente importante', 5], ['very important', 5], ['extremely important', 5], ['muito importante', 5], ['extremamente importante', 5], ['sehr wichtig', 5], ['sangat penting', 5]
    ])
  },
  {
    name: 'intensity_5_multilang',
    k: 5,
    map: new Map([
      ['pas du tout', 1], ['un peu', 2], ['modérément', 3], ['moyennement', 3], ['beaucoup', 4], ['énormément', 5], ['extrêmement', 5],
      ['nada', 1], ['para nada', 1], ['en absoluto', 1], ['not at all', 1], ['gar nicht', 1], ['überhaupt nicht', 1], ['tidak sama sekali', 1],
      ['un poco', 2], ['poco', 2], ['a little', 2], ['slightly', 2], ['um pouco', 2], ['pouco', 2], ['ein wenig', 2], ['kaum', 2], ['sedikit', 2],
      ['moderadamente', 3], ['algo', 3], ['moderately', 3], ['somewhat', 3], ['razoavelmente', 3], ['mittelmäßig', 3], ['teilweise', 3], ['cukup', 3],
      ['bastante', 4], ['mucho', 4], ['quite a bit', 4], ['very', 4], ['a lot', 4], ['muito', 4], ['ziemlich', 4], ['stark', 4], ['banyak', 4],
      ['muchísimo', 5], ['extremadamente', 5], ['totalmente', 5], ['extremely', 5], ['completely', 5], ['extremamente', 5], ['sehr stark', 5], ['völlig', 5], ['sangat banyak', 5]
    ])
  },
  {
    name: 'phq_gad_4_multilang',
    k: 4,
    minVal: 0,
    map: new Map([
      ['jamais', 0], ['pas du tout', 0], ['plusieurs jours', 1], ['plus de la moitié du temps', 2], ['plus de la moitié des jours', 2], ['presque tous les jours', 3],
      ['nunca', 0], ['para nada', 0], ['not at all', 0], ['nenhuma vez', 0], ['tidak pernah', 0], ['überhaupt nicht', 0],
      ['varios días', 1], ['varios dias', 1], ['several days', 1], ['vários dias', 1], ['beberapa hari', 1], ['an einzelnen tagen', 1],
      ['más de la mitad de los días', 2], ['mas de la mitad de los dias', 2], ['more than half the days', 2], ['mais da metade dos dias', 2], ['lebih dari setengah hari', 2], ['an mehr als der hälfte der tage', 2],
      ['casi todos los días', 3], ['casi todos los dias', 3], ['nearly every day', 3], ['quase todos os dias', 3], ['hampir setiap hari', 3], ['beinahe jeden tag', 3]
    ])
  },
  {
    name: 'schulnoten_6_de',
    k: 6,
    descending: true,
    map: new Map([['sehr gut', 1], ['gut', 2], ['befriedigend', 3], ['ausreichend', 4], ['mangelhaft', 5], ['ungenügend', 6]])
  }
];

const INVISIBLE_CHARS_RE = /[\u200B-\u200F\u202A-\u202E\uFEFF]/g;
const LEADING_DECOR_RE = /^[\s•▪▸►–—\-*✅☑️✔️🟢🟡🟠🔴🔵⚪⚫😀-🙏🚀-🛿]+(?=\s*[\p{L}\p{N}])/u;
const NEGATION_WORD_RE = /\b(?:no|not|nor|neither|ni|nem|nicht|nie|niemals|kein|keine|nunca|never|nada|pas|jamais|aucun|tidak|kurang|bukan|sin|sem|ohne|nao|falso|false|lehne|kaum|gar)\b/g;
const PRIVATIVE_STEM_RE = /\b(desac|disag|dissat|insat|unzuf|unchar|unlik|unimp|improv|desfav|infrec|unwar|discordo|desacord|untrue)\w*/g;
const PRIVATIVE_PREFIX_RE = /\b(des|dis|in|im|un)([a-z]{4,})\b/g;
const UNIT_STOPWORDS_RE = /^(?:seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?|a[ñn]os?|anos?|d[ií]as?|horas?|meses?|semanas?|minutos?|segundos?|personas?|people|pesos?|d[oó]lares?|euros?|reais?|usd|eur|mxn|brl|km|kg|cm|mm|pct|percent|times?|veces|vezes|items?|[ií]tems?)$/i;
const SUMMARY_ROW_RE = /^(?:total(?:es)?|suma|sum|promedio|average|avg|media|m[eé]dia|mean|moyenne|somme|[eé]cart[\s-]type|desviaci[oó]n(?:\s+est[aá]ndar)?|desvio(?:\s+padr[aã]o)?|sd|std(?:\s*dev)?|min|m[ií]n|max|m[aá]x|conteo|count|n\s*total|subtotal)$/i;

export function normLabel(s) {
  return String(s || '')
    .replace(INVISIBLE_CHARS_RE, '')
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .normalize('NFKC')
    .replace(LEADING_DECOR_RE, '')
    .toLowerCase()
    .replace(/\s*\([a-z]{1,4}\)\s*$/i, '') // strip trailing abbreviations like "(ss)" or "(a)"
    .replace(/\/[ao]\b/gi, '')             // strip ES/PT gender "/a", "/o"
    .replace(/\s*\/\s*/g, '/')             // "teils / teils" -> "teils/teils"
    .replace(/\s*-\s*/g, '-')              // "ragu - ragu" -> "ragu-ragu"
    .replace(/[.!,;]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function foldGermanSs(s) {
  return s.replace(/ß/g, 'ss');
}

function stripDiacritics(s) {
  return foldGermanSs(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function extractNegWordsSig(folded) {
  const matches = folded.match(NEGATION_WORD_RE);
  if (!matches) return '';
  return Array.from(new Set(matches)).sort().join('|');
}

function extractPrivativePairs(folded) {
  const pairs = [];
  PRIVATIVE_PREFIX_RE.lastIndex = 0;
  let m;
  while ((m = PRIVATIVE_PREFIX_RE.exec(folded)) !== null) {
    pairs.push({ full: m[0], root: m[2] });
  }
  return pairs;
}

/**
 * Strict polarity-parity guard preventing opposite-pole fuzzy collisions
 * (e.g., "totalmente desacuerdo" vs "totalmente de acuerdo", "insatisfecho" vs "satisfecho",
 * "unzufrieden" vs "zufrieden", "unlikely" vs "likely", "no de acuerdo" vs "de acuerdo").
 */
function extractPrivativeStemSig(folded) {
  const stems = [];
  PRIVATIVE_STEM_RE.lastIndex = 0;
  let m;
  while ((m = PRIVATIVE_STEM_RE.exec(folded)) !== null) stems.push(m[1]);
  return stems.length ? Array.from(new Set(stems)).sort().join('|') : '';
}

function hasPolarityConflict(inputFolded, candFolded) {
  if (extractNegWordsSig(inputFolded) !== extractNegWordsSig(candFolded)) return true;
  if (extractPrivativeStemSig(inputFolded) !== extractPrivativeStemSig(candFolded)) return true;
  const pA = extractPrivativePairs(inputFolded);
  const pB = extractPrivativePairs(candFolded);
  for (const x of pA) {
    const stem = x.root.slice(0, Math.max(4, x.root.length - 1));
    if (new RegExp(`\\b${stem}`).test(candFolded)) return true;
  }
  for (const x of pB) {
    const stem = x.root.slice(0, Math.max(4, x.root.length - 1));
    if (new RegExp(`\\b${stem}`).test(inputFolded)) return true;
  }
  return false;
}

/**
 * Optimal String Alignment / bounded Damerau-Levenshtein distance
 * (adjacent transpositions like "Totalemnte" -> "Totalmente" cost 1).
 */
function damerauLevenshtein(a, b, maxDist) {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  const prev2 = new Int16Array(lb + 1);
  const prev = new Int16Array(lb + 1);
  const curr = new Int16Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cb = b.charCodeAt(j - 1);
      const cost = ca === cb ? 0 : 1;
      let d = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && ca === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === cb) {
        const trans = prev2[j - 2] + 1;
        if (trans < d) d = trans;
      }
      curr[j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > maxDist) return maxDist + 1;
    prev2.set(prev);
    prev.set(curr);
  }
  return prev[lb];
}

// Precompute diacritic-folded lookup structures once per lexicon (zero runtime overhead!)
for (const lex of LIKERT_LEXICONS) {
  const foldedMap = new Map();
  const ambiguous = new Set();
  const foldedEntries = [];
  for (const [k, rank] of lex.map.entries()) {
    const f = stripDiacritics(k);
    if (foldedMap.has(f) && foldedMap.get(f).rank !== rank) {
      ambiguous.add(f);
    } else if (!foldedMap.has(f)) {
      foldedMap.set(f, { rank, canonical: k });
    }
    if (f.length >= 6) {
      foldedEntries.push({ folded: f, rank, canonical: k });
    }
  }
  for (const a of ambiguous) foldedMap.delete(a);
  lex.foldedMap = foldedMap;
  lex.foldedEntries = foldedEntries;
}

/**
 * Decodes raw bytes with BOM + UTF-16LE null-byte detection + strict UTF-8 fallback to Windows-1252.
 */
export function decodeTextBytes(input) {
  if (typeof input === 'string') {
    const cleaned = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
    return { text: cleaned, encoding: 'utf-8', hadBom: input.charCodeAt(0) === 0xfeff };
  }
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes.subarray(2)), encoding: 'utf-16le', hadBom: true };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes.subarray(2)), encoding: 'utf-16be', hadBom: true };
  }
  let start = 0;
  let hadBom = false;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    start = 3;
    hadBom = true;
  }

  // Heuristic for BOM-less UTF-16LE (common in Qualtrics TSV exports)
  const probeLen = Math.min(bytes.length - start, 512);
  if (probeLen >= 16) {
    let oddZeros = 0;
    let evenZeros = 0;
    for (let i = start; i < start + probeLen; i++) {
      if (bytes[i] === 0) {
        if ((i - start) % 2 === 1) oddZeros++;
        else evenZeros++;
      }
    }
    if (oddZeros > probeLen * 0.25 && evenZeros < probeLen * 0.05) {
      return { text: new TextDecoder('utf-16le').decode(bytes.subarray(start)), encoding: 'utf-16le', hadBom };
    }
    if (evenZeros > probeLen * 0.25 && oddZeros < probeLen * 0.05) {
      return { text: new TextDecoder('utf-16be').decode(bytes.subarray(start)), encoding: 'utf-16be', hadBom };
    }
  }

  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(start));
    return { text, encoding: 'utf-8', hadBom };
  } catch {
    const text = new TextDecoder('windows-1252').decode(bytes.subarray(start));
    return { text, encoding: 'windows-1252', hadBom };
  }
}

/**
 * Quote-aware RFC-4180 CSV/TSV parser (handles embedded newlines & escaped "" quotes).
 */
export function parseDelimitedText(text, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const n = text.length;

  for (let i = 0; i < n; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < n && text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.trim().length === 0) {
      field = '';
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (i + 1 < n && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function sniffDelimiter(text) {
  const candidates = [',', ';', '\t', '|'];
  const sample = text.slice(0, 65536);
  let best = ',';
  let bestScore = -1;

  for (const d of candidates) {
    const parsedAll = parseDelimitedText(sample, d).filter(r => r.some(c => c.trim() !== ''));
    if (parsedAll.length === 0) continue;
    // Drop the last line of the 64KB slice if sample was truncated mid-line
    const parsed = (text.length > 65536 && parsedAll.length > 2) ? parsedAll.slice(0, -1) : parsedAll;
    const take = parsed.slice(0, Math.min(20, parsed.length));
    const counts = take.map(r => r.length);
    const first = counts[0];
    if (first <= 1) continue;
    const consistent = counts.filter(c => c === first).length / counts.length;
    const score = consistent * 100 + Math.min(first, 50);
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

/**
 * Infers column-wide DMY vs MDY preference once across an entire timestamp column
 * (prevents per-row DMY/MDY flips that corrupt US midnight durations by -266 days!).
 */
function inferColumnDateOrder(values) {
  let dotHits = 0;
  let dmyEvidence = 0;
  let mdyEvidence = 0;
  const lim = Math.min(values.length, 500);
  for (let i = 0; i < lim; i++) {
    const s = String(values[i] || '').trim();
    const m = /^(\d{1,2})([/.-])(\d{1,2})\2(\d{2,4})\b/.exec(s);
    if (!m) continue;
    if (m[2] === '.') dotHits++;
    const a = parseInt(m[1], 10);
    const b = parseInt(m[3], 10);
    if (a > 12 && b <= 12) dmyEvidence++;
    else if (b > 12 && a <= 12) mdyEvidence++;
  }
  if (dotHits > 0 && mdyEvidence === 0) return 'DMY';
  if (mdyEvidence > dmyEvidence) return 'MDY';
  return 'DMY';
}

/**
 * Parses timestamps in ISO 8601 (UTC-consistent), Qualtrics, MS Forms, KoBo, DE (DD.MM.YYYY),
 * ID (DD/MM/YYYY HH.mm.ss WIB/WITA/WIT), ES/PT (a. m. / p. m.), DMY or MDY into Unix seconds.
 */
export function parseTimestampSeconds(raw, dateOrder = 'DMY') {
  if (raw === null || raw === undefined) return NaN;
  let s = String(raw).trim();
  if (!s) return NaN;

  // Normalize Spanish/Portuguese "a. m." / "p. m." and Indonesian timezone tags (WIB/WITA/WIT)
  s = s.replace(/\ba\.\s*m\.?/gi, 'AM').replace(/\bp\.\s*m\.?/gi, 'PM');
  let tzOffsetSec = 0;
  const idTz = /\s+(WIB|WITA|WIT)$/i.exec(s);
  if (idTz) {
    const tag = idTz[1].toUpperCase();
    tzOffsetSec = tag === 'WIB' ? 7 * 3600 : (tag === 'WITA' ? 8 * 3600 : 9 * 3600);
    s = s.slice(0, idTz.index).trim();
  }

  // ISO-8601 or YYYY-MM-DD[ T]HH:MM:SS or YYYY/MM/DD HH:MM:SS (UTC-consistent when no TZ offset!)
  const isoM = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2})(?:\.(\d+))?)?(?:\s*(AM|PM))?)?(?:\s*(Z|[+-]\d{2}:?\d{2}))?$/i.exec(s);
  if (isoM) {
    const yr = parseInt(isoM[1], 10);
    const mo = parseInt(isoM[2], 10);
    const dy = parseInt(isoM[3], 10);
    let hr = isoM[4] ? parseInt(isoM[4], 10) : 0;
    const min = isoM[5] ? parseInt(isoM[5], 10) : 0;
    const sec = isoM[6] ? parseInt(isoM[6], 10) : 0;
    const frac = isoM[7] ? parseFloat('0.' + isoM[7]) : 0;
    const ampm = isoM[8] ? isoM[8].toUpperCase() : '';
    if (ampm === 'PM' && hr < 12) hr += 12;
    if (ampm === 'AM' && hr === 12) hr = 0;
    let ms = Date.UTC(yr, mo - 1, dy, hr, min, sec) + Math.round(frac * 1000);
    if (isoM[9] && isoM[9].toUpperCase() !== 'Z') {
      const z = isoM[9].replace(':', '');
      const sign = z[0] === '-' ? -1 : 1;
      const zMin = parseInt(z.slice(1, 3), 10) * 60 + parseInt(z.slice(3, 5), 10);
      ms -= sign * zMin * 60000;
    } else if (tzOffsetSec) {
      ms -= tzOffsetSec * 1000;
    }
    return Number.isFinite(ms) ? ms / 1000 : NaN;
  }

  // DD/MM/YYYY, DD.MM.YYYY, or MM/DD/YYYY with optional comma + HH:MM:SS or HH.mm.ss (ID)
  const m = /^(\d{1,2})([/.-])(\d{1,2})\2(\d{2,4})(?:[,\s]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*(AM|PM))?)?$/i.exec(s);
  if (m) {
    const a = parseInt(m[1], 10);
    const sep = m[2];
    const b = parseInt(m[3], 10);
    let yr = parseInt(m[4], 10);
    if (yr < 100) yr += 2000;
    let hr = m[5] ? parseInt(m[5], 10) : 0;
    const min = m[6] ? parseInt(m[6], 10) : 0;
    const sec = m[7] ? parseInt(m[7], 10) : 0;
    const ampm = m[8] ? m[8].toUpperCase() : '';
    if (ampm === 'PM' && hr < 12) hr += 12;
    if (ampm === 'AM' && hr === 12) hr = 0;

    let day, month;
    if (sep === '.') {
      day = a; month = b;
    } else if (dateOrder === 'MDY') {
      month = a; day = b;
      if (a > 12 && b <= 12) { day = a; month = b; }
    } else {
      day = a; month = b;
      if (b > 12 && a <= 12) { month = a; day = b; }
    }
    const ms = Date.UTC(yr, month - 1, day, hr, min, sec) - tzOffsetSec * 1000;
    return Number.isFinite(ms) ? ms / 1000 : NaN;
  }

  const parsed = Date.parse(s);
  return Number.isFinite(parsed) ? parsed / 1000 : NaN;
}

function parseNumericToken(raw, decimalComma) {
  if (raw === null || raw === undefined) return { value: NaN, isError: false, isMissing: true };
  const s = String(raw).replace(INVISIBLE_CHARS_RE, '').replace(/\u00A0/g, ' ').trim();
  if (!s) return { value: NaN, isError: false, isMissing: true };
  if (EXCEL_ERROR_RE.test(s)) return { value: NaN, isError: true, isMissing: true };
  if (MISSING_TOKENS.has(s.toLowerCase())) return { value: NaN, isError: false, isMissing: true };

  let norm = s;
  if (decimalComma && /^-?\d+,\d+$/.test(norm)) {
    norm = norm.replace(',', '.');
  }
  const num = Number(norm);
  if (Number.isFinite(num)) return { value: num, isError: false, isMissing: false };
  return { value: NaN, isError: false, isMissing: false };
}

function extractNumericAnchor(raw) {
  const s = String(raw || '').replace(INVISIBLE_CHARS_RE, '').replace(/\u00A0/g, ' ').trim();
  if (!s) return NaN;
  // Pure star ratings: "⭐⭐⭐", "★★★★☆" (1..10 stars)
  if (/^[⭐🌟★]+(?:\s*[☆✩])*$/u.test(s)) {
    const stars = (s.match(/[⭐🌟★]/gu) || []).length;
    if (stars >= 1 && stars <= 10) return stars;
  }
  // Numeric star labels: "5 estrellas", "4 stars", "3 estrelas"
  let m = /^(\d{1,2})\s*(?:stars?|estrellas?|estrelas?|sterne?|bintang)$/i.exec(s);
  if (m) {
    const v = parseInt(m[1], 10);
    if (v >= 1 && v <= 10) return v;
  }
  // Leading anchor with punctuation (supports zero-space "1.Totalmente", "5)Siempre", "(1) Label", "5 - Label", "1 = Label")
  m = /^\(?\s*(\d{1,2})\s*(?:\)|[-:=–.])\s*(\D.*)$/.exec(s);
  if (m) {
    const tail = m[2].trim();
    if (!/^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|ene|abr|ago|dic|fev|mai|out|janv|f[eé]vr|avr|juin|juil|ao[uû]t|d[eé]c)\b/i.test(tail) && !/^[A-Za-z]$/.test(tail)) {
      return parseInt(m[1], 10);
    }
  }
  // Leading anchor with space + non-unit word ("1 Totalmente en desacuerdo", "5 Strongly agree")
  m = /^(\d{1,2})\s+([\p{L}]{3,})/u.exec(s);
  if (m && !UNIT_STOPWORDS_RE.test(m[2])) {
    const v = parseInt(m[1], 10);
    if (v >= 0 && v <= 10) return v;
  }
  // Trailing parenthetical anchor: "Strongly Agree (5)", "Sangat Setuju (5)"
  m = /\D\(\s*(\d{1,2})\s*\)$/.exec(s);
  if (m) return parseInt(m[1], 10);
  // LimeSurvey default answer codes: "A1".."A10" or "AO01".."AO10"
  m = /^AO?0?(\d{1,2})$/i.exec(s);
  if (m) return parseInt(m[1], 10);
  return NaN;
}

/**
 * Deduplicates headers safely using Map (prototype-pollution proof against "__proto__" / "constructor").
 */
function disambiguateHeaders(rawHeaders) {
  const seen = new Map();
  const headers = [];
  const renamed = [];
  for (let i = 0; i < rawHeaders.length; i++) {
    let base = String(rawHeaders[i] ?? '').trim();
    if (!base) base = `Col_${i + 1}`;
    const key = base.toLowerCase();
    const count = (seen.get(key) || 0) + 1;
    seen.set(key, count);
    if (count === 1) {
      headers.push(base);
    } else {
      const next = `${base}__dup${count}`;
      headers.push(next);
      renamed.push({ original: base, renamed: next, index: i });
    }
  }
  return { headers, renamed };
}

function lookupLexiconVal(lexMap, norm) {
  if (lexMap.has(norm)) return lexMap.get(norm);
  const folded = foldGermanSs(norm);
  if (folded !== norm && lexMap.has(folded)) return lexMap.get(folded);
  return undefined;
}

/**
 * Resolves a single normalized label against a lexicon with 3-tier safety:
 *  1. Exact normalized match (distance 0)
 *  2. Exact diacritic-stripped match (distance 0, e.g. missing tildes "mas de la mitad")
 *  3. Polarity-protected bounded Damerau-Levenshtein typo recovery (len>=6: d<=1, len>=12: d<=2,
 *     requiring runner-up different rank >= bestDist + 2 and identical polarity/negation markers).
 */
function lookupLexiconWithFuzzy(lex, norm) {
  const exact = lookupLexiconVal(lex.map, norm);
  if (exact !== undefined) return { rank: exact, distance: 0, matched: norm };

  const folded = stripDiacritics(norm);
  const foldedHit = lex.foldedMap.get(folded);
  if (foldedHit !== undefined) return { rank: foldedHit.rank, distance: 0, matched: foldedHit.canonical };

  if (lex.requireAllMatch || folded.length < 6) return null;
  const maxDist = folded.length >= 12 ? 2 : 1;

  let bestDist = maxDist + 1;
  let bestRank = undefined;
  let bestCanonical = null;
  let secondBestOtherRankDist = maxDist + 3;

  for (const entry of lex.foldedEntries) {
    if (Math.abs(folded.length - entry.folded.length) > maxDist + 2) continue;
    if (hasPolarityConflict(folded, entry.folded)) continue;
    const d = damerauLevenshtein(folded, entry.folded, maxDist + 2);
    if (d < bestDist) {
      if (bestRank !== undefined && bestRank !== entry.rank && bestDist < secondBestOtherRankDist) {
        secondBestOtherRankDist = bestDist;
      }
      bestDist = d;
      bestRank = entry.rank;
      bestCanonical = entry.canonical;
    } else if (entry.rank !== bestRank && d < secondBestOtherRankDist) {
      secondBestOtherRankDist = d;
    }
  }

  if (bestRank !== undefined && bestDist <= maxDist && secondBestOtherRankDist >= bestDist + 2) {
    return { rank: bestRank, distance: bestDist, matched: bestCanonical };
  }
  return null;
}

function detectLikertMapping(nonEmptyStrings) {
  if (nonEmptyStrings.length === 0) return null;
  const substantive = [];
  for (const s of nonEmptyStrings) {
    const nl = normLabel(s);
    if (nl && !MISSING_TOKENS.has(nl)) substantive.push(nl);
  }
  if (substantive.length === 0) return null;
  const uniqueNorm = new Set(substantive);
  if (uniqueNorm.size < 2 || uniqueNorm.size > 12) return null;

  // Detect whether any explicit neutral/midpoint label appears (for 4/6-pt vs 5/7-pt disambiguation!)
  const hasMidpointLabel = Array.from(uniqueNorm).some(u => {
    const f = stripDiacritics(u);
    return /^(?:neutral|neutro|netral|undecided|uncertain|indeciso|indiferente|teils\/teils|weder noch|unentschieden|ragu[- ]ragu|ni de acuerdo ni en desacuerdo|ni acuerdo ni desacuerdo|neither agree (?:nor|or) disagree|nem concordo nem discordo|ni satisfecho ni insatisfecho|neither satisfied nor dissatisfied|nem satisfeito nem insatisfeito|ni verdadero ni falso|neither true nor false|nem verdadeiro nem falso|biasa saja|regular|aceptable|razoavel|n|r|rr|rg)$/.test(f);
  });

  for (const lex of LIKERT_LEXICONS) {
    if (lex.noMidpoint && hasMidpointLabel) continue;
    if (lex.requireEndpoints && !lex.requireEndpoints.every(ep => uniqueNorm.has(ep))) continue;

    let hits = 0;
    const mappedRanks = new Set();
    const usedMap = new Map();
    const fuzzyMatches = [];
    // Track canonical-key collisions separately from typo variants of the same canonical label!
    const exactCanonicalsByRank = new Map();

    for (const u of uniqueNorm) {
      const hit = lookupLexiconWithFuzzy(lex, u);
      if (hit !== null) {
        usedMap.set(u, hit.rank);
        mappedRanks.add(hit.rank);
        if (hit.distance > 0) {
          fuzzyMatches.push({ norm: u, matched: hit.matched, rank: hit.rank, distance: hit.distance });
        } else {
          let s = exactCanonicalsByRank.get(hit.rank);
          if (!s) { s = new Set(); exactCanonicalsByRank.set(hit.rank, s); }
          s.add(hit.matched);
        }
      }
    }
    for (const s of substantive) {
      if (usedMap.has(s)) hits++;
    }
    const cov = hits / substantive.length;
    const minCov = lex.requireAllMatch ? 0.95 : 0.80;
    if (cov < minCov || mappedRanks.size < 2) continue;

    // Anti-collapse guard: for 7-pt/6-pt lexicons, require >5 distinct ranks (or explicit 6/7-pt distinguishing pair)
    // For 5-pt lexicons, NEVER match if two distinct EXACT canonical labels collapse onto the SAME integer rank!
    // (Allowing a typo variant like "totalmente de acurdo" + "totalmente de acuerdo" to share rank 5 cleanly!)
    let exactRankCollapse = false;
    for (const setOfCanon of exactCanonicalsByRank.values()) {
      if (setOfCanon.size > 1) { exactRankCollapse = true; break; }
    }

    if (lex.requireDistinguishing) {
      if (mappedRanks.size < (lex.k === 7 ? 6 : 5)) {
        const hasOuter = lex.k === 7
          ? (mappedRanks.has(2) || mappedRanks.has(6))
          : (mappedRanks.has(2) || mappedRanks.has(5));
        const hasInner = lex.k === 7
          ? (mappedRanks.has(3) || mappedRanks.has(5))
          : (mappedRanks.has(3) || mappedRanks.has(4));
        if (!(hasOuter && hasInner)) continue;
      }
    } else if (exactRankCollapse) {
      continue;
    }

    // Never leave a phantom midpoint gap on an even 4-pt scale!
    if (lex.k === 5 && !hasMidpointLabel && mappedRanks.size === 4 && !mappedRanks.has(3)) {
      continue;
    }

    return {
      lexicon: lex.name,
      k: lex.k,
      minVal: lex.minVal ?? 1,
      descending: lex.descending === true,
      map: usedMap,
      fuzzyMatches,
      coverage: cov
    };
  }
  return null;
}

/**
 * Main unified parser & platform schema gatekeeper for CSV, TSV, and XLSX.
 * Returns clean typed dataset + full diagnostics for UI confirmation & audit manifest.
 */
export async function parseSurveyFile(input, options = {}) {
  const fileName = options.fileName || 'dataset.csv';
  const lowerName = fileName.toLowerCase();

  // Sniff magic bytes BEFORE filename extension (catches legacy .xls BIFF8 and unnamed .xlsx buffers!)
  let isXlsxMagic = false;
  if (input && typeof input !== 'string') {
    const b = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (b.length >= 8 &&
      b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 &&
      b[4] === 0xa1 && b[5] === 0xb1 && b[6] === 0x1a && b[7] === 0xe1) {
      const err = new Error('Legacy binary .xls (BIFF8) is not supported. Save as .xlsx or .csv.');
      err.code = 'LEGACY_XLS_UNSUPPORTED';
      throw err;
    }
    if (b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) {
      isXlsxMagic = true;
    }
  }

  const diagnostics = {
    fileName,
    format: (isXlsxMagic || lowerName.endsWith('.xlsx')) ? 'xlsx' : 'delimited',
    encoding: 'utf-8',
    delimiter: null,
    decimalComma: false,
    platform: 'generic',
    qualtricsHeaderRowsStripped: 0,
    mergedHeadersCombined: false,
    duplicateHeadersRenamed: [],
    quarantinedPreviewOrIncompleteRows: 0,
    quarantinedAllMissingRows: 0,
    excelFormulaErrorsSanitized: 0,
    sentinelMissingRecoded: 0,
    preambleRowsSkipped: 0,
    quarantinedSummaryRows: 0,
    fuzzyTypoCorrections: [],
    siblingPoolsResolved: 0,
    customLikertGroups: [],
    mixedScaleWidths: { detected: false, distinctK: [], counts: {} },
    exactDuplicateResponseRows: [],
    redcapCheckboxColsExcluded: [],
    multiSelectColsExcluded: [],
    zeroVarianceCols: [],
    durationSource: null,
    rtStatus: 'DISABLED_NO_DURATION',
    invalidNonPositiveRtCount: 0,
    clockSkewNegativeRtCount: 0,
    koboBulkSyncWarning: false,
    warnings: []
  };

  let rawRows;
  if (diagnostics.format === 'xlsx') {
    const xlsxRes = await parseXlsx(input, options);
    rawRows = xlsxRes.rows;
    diagnostics.excelFormulaErrorsSanitized += xlsxRes.excelFormulaErrors;
    diagnostics.sheetName = xlsxRes.sheetName;
    diagnostics.sheetNames = xlsxRes.sheetNames || (xlsxRes.sheetName ? [xlsxRes.sheetName] : []);
    diagnostics.sheetIndex = options.sheetIndex || 0;
    diagnostics.is1904 = xlsxRes.is1904;
    diagnostics.mergedHeadersFilled = xlsxRes.mergedHeadersFilled;
  } else {
    const decoded = decodeTextBytes(input);
    diagnostics.encoding = decoded.encoding;
    diagnostics.hadBom = decoded.hadBom;
    let csvText = decoded.text;
    let forcedDelim = options.delimiter || null;
    // Strip Excel `sep=;` / `sep=";"` / `sep=,` / `sep=\t` directive line BEFORE sniffing delimiter!
    const sepDirective = /^sep="?([;,\t|])"?[ \t]*(?:\r\n|\r|\n)/i.exec(csvText);
    if (sepDirective) {
      forcedDelim = forcedDelim || sepDirective[1];
      csvText = csvText.slice(sepDirective[0].length);
    }
    const delim = forcedDelim || sniffDelimiter(csvText);
    diagnostics.delimiter = delim;
    rawRows = parseDelimitedText(csvText, delim);
  }

  // Trim completely empty trailing/leading ghost rows
  rawRows = rawRows.filter(r => r.some(c => String(c ?? '').trim() !== ''));
  if (rawRows.length < 2) {
    throw new Error('DATASET_TOO_SMALL_OR_EMPTY');
  }

  // Compute max used columns and trim completely empty trailing columns
  let maxCols = 0;
  for (const r of rawRows) {
    for (let c = r.length - 1; c >= 0; c--) {
      if (String(r[c] ?? '').trim() !== '') {
        if (c + 1 > maxCols) maxCols = c + 1;
        break;
      }
    }
  }
  rawRows = rawRows.map(r => {
    const row = new Array(maxCols);
    for (let c = 0; c < maxCols; c++) row[c] = r[c] !== undefined && r[c] !== null ? String(r[c]) : '';
    return row;
  });

  // 0. Skip Excel Row-1..3 title-banner preamble rows (e.g. "Encuesta de Clima 2026" in A1 only)
  let preambleOffset = 0;
  if (maxCols >= 4 && rawRows.length >= 4) {
    for (let candHdr = 1; candHdr <= Math.min(3, rawRows.length - 2); candHdr++) {
      const hdrFilled = rawRows[candHdr].filter(c => c.trim() !== '').length;
      if (hdrFilled / maxCols < 0.70) continue;
      let allPrevSparse = true;
      for (let prev = 0; prev < candHdr; prev++) {
        const prevFilled = rawRows[prev].filter(c => c.trim() !== '').length;
        if (prevFilled / maxCols >= 0.30) { allPrevSparse = false; break; }
      }
      if (allPrevSparse) {
        rawRows = rawRows.slice(candHdr);
        preambleOffset = candHdr;
        diagnostics.preambleRowsSkipped = candHdr;
        diagnostics.warnings.push('PREAMBLE_TITLE_ROWS_SKIPPED');
        break;
      }
    }
  }

  // 1. Detect Qualtrics 3-row headers (Row 3 contains {"ImportId":...})
  let rawHeaders = rawRows[0];
  let questionLabels = null;
  let dataStartIdx = 1;

  if (rawRows.length >= 4) {
    const row3Hits = rawRows[2].filter(c => /\{\s*"ImportId"\s*:/i.test(c)).length;
    if (row3Hits >= 2) {
      diagnostics.platform = 'qualtrics';
      diagnostics.qualtricsHeaderRowsStripped = 2;
      questionLabels = rawRows[1].slice();
      dataStartIdx = 3;
    }
  }

  // 2. Detect 2-row merged matrix headers (SurveyMonkey / LimeSurvey):
  // If row 0 had repeated merged group labels AND row 1 looks like non-numeric sub-item labels
  if (dataStartIdx === 1 && rawRows.length >= 3) {
    const r0 = rawRows[0];
    const r1 = rawRows[1];
    let repeatedPairs = 0;
    for (let c = 1; c < maxCols; c++) {
      if (r0[c].trim() !== '' && r0[c].trim() === r0[c - 1].trim()) repeatedPairs++;
    }
    const r1NonEmpty = r1.filter(v => v.trim() !== '');
    const r1Numeric = r1NonEmpty.filter(v => Number.isFinite(Number(v.trim().replace(',', '.')))).length;
    if ((repeatedPairs >= 2 || (diagnostics.mergedHeadersFilled || 0) >= 2) &&
      r1NonEmpty.length >= Math.max(2, maxCols * 0.4) &&
      r1Numeric / Math.max(1, r1NonEmpty.length) < 0.25) {
      rawHeaders = r0.map((h, c) => {
        const sub = r1[c].trim();
        const top = h.trim();
        if (top && sub && top !== sub) return `${top} :: ${sub}`;
        return sub || top || `Col_${c + 1}`;
      });
      dataStartIdx = 2;
      diagnostics.mergedHeadersCombined = true;
      if (diagnostics.platform === 'generic') diagnostics.platform = 'matrix_2row';
    }
  }

  // 2b. Detect SoSci Survey 2-row or 1-row header (CASE + QUESTNNR / TIME_SUM / TIME_RSI / LASTDATA / LASTPAGE+TIME001)
  if (dataStartIdx === 1 && rawRows.length >= 3) {
    const r0Low = rawRows[0].map(c => c.trim().toLowerCase());
    const looksSoSci = r0Low.includes('case') && (
      r0Low.includes('questnnr') || r0Low.includes('time_sum') || r0Low.includes('time_rsi') || r0Low.includes('lastdata') ||
      (r0Low.includes('lastpage') && r0Low.some(h => /^time0*\d+$/.test(h)))
    );
    if (looksSoSci) {
      diagnostics.platform = 'sosci_survey';
      const r1NonEmpty = rawRows[1].filter(v => v.trim() !== '');
      const r1Numeric = r1NonEmpty.filter(v => Number.isFinite(Number(v.trim().replace(',', '.')))).length;
      if (r1NonEmpty.length >= 2 && r1Numeric / r1NonEmpty.length < 0.25) {
        questionLabels = rawRows[1].slice();
        dataStartIdx = 2;
      }
    }
  }

  const { headers, renamed } = disambiguateHeaders(rawHeaders);
  diagnostics.duplicateHeadersRenamed = renamed;
  if (renamed.length > 0) diagnostics.warnings.push('DUPLICATE_HEADER_RENAMED');

  let dataRows = rawRows.slice(dataStartIdx);

  // 2c. Quarantine trailing Excel "Total" / "Promedio" / "Average" / "SD" summary rows BEFORE column classification
  // (Prevents a bottom "=SUM(B2:B101)" = 420 row from destroying numeric range detection across all Likert columns!)
  let summaryChecks = 0;
  while (summaryChecks < 3 && dataRows.length > 2) {
    const bottom = dataRows[dataRows.length - 1];
    const firstNonEmpty = [];
    let numericCells = 0;
    for (let c = 0; c < maxCols; c++) {
      const t = bottom[c].replace(INVISIBLE_CHARS_RE, '').trim();
      if (!t) continue;
      if (firstNonEmpty.length < 2) firstNonEmpty.push(t);
      const nTry = Number(t.replace(',', '.'));
      if (Number.isFinite(nTry)) numericCells++;
    }
    const isSummaryLabel = firstNonEmpty.some(tok => SUMMARY_ROW_RE.test(tok));
    if (isSummaryLabel && numericCells >= 2) {
      dataRows.pop();
      diagnostics.quarantinedSummaryRows++;
      summaryChecks++;
    } else {
      break;
    }
  }
  if (diagnostics.quarantinedSummaryRows > 0) {
    diagnostics.warnings.push('TRAILING_SUMMARY_ROWS_QUARANTINED');
  }

  // Detect platform hints from header names (5 languages)
  const headerLower = headers.map(h => h.toLowerCase());
  const hasStartTime = headerLower.some(h => h === 'start time' || h === 'hora de inicio' || h === 'hora de início' || h === 'waktu mulai' || h === 'startzeit');
  const hasCompTime = headerLower.some(h => h === 'completion time' || h === 'hora de finalización' || h === 'hora de finalizacion' || h === 'hora de conclusão' || h === 'waktu selesai' || h === 'fertigstellungszeit');
  const hasKoboSub = headerLower.includes('_submission_time');
  const hasKoboStart = headerLower.includes('start') && headerLower.includes('end');
  const hasGFormsTs = headerLower[0] === 'timestamp' || headerLower[0] === 'marca temporal' || headerLower[0] === 'marca de tiempo' || headerLower[0] === 'carimbo de data/hora' || headerLower[0] === 'horodateur' || headerLower[0] === 'cap waktu' || headerLower[0] === 'zeitstempel';
  const hasRedcapDummies = headers.some(h => /^[a-z0-9_]+___\d+$/i.test(h));
  const hasUnipark = headerLower.includes('lfdn') && (headerLower.includes('dispcode') || headerLower.includes('tester'));
  const hasLimeSurvey = headerLower.includes('interviewtime') || headerLower.includes('submitdate') || headerLower.includes('startlanguage');

  if (diagnostics.platform === 'generic') {
    if (hasUnipark) diagnostics.platform = 'unipark';
    else if (hasLimeSurvey) diagnostics.platform = 'limesurvey';
    else if (hasKoboSub || hasKoboStart) diagnostics.platform = 'kobotoolbox';
    else if (hasRedcapDummies) diagnostics.platform = 'redcap';
    else if (hasStartTime && hasCompTime) diagnostics.platform = 'ms_forms';
    else if (hasGFormsTs) diagnostics.platform = 'google_forms';
  }

  // Detect European decimal comma whenever delimiter !== ',' (includes ';', SoSci UTF-16LE '\t', '|', and XLSX strings!)
  if (diagnostics.delimiter !== ',') {
    let commaDecHits = 0;
    const lim = Math.min(dataRows.length, 50);
    for (let r = 0; r < lim; r++) {
      for (let c = 0; c < maxCols; c++) {
        if (/^-?\d+,\d+$/.test(dataRows[r][c].trim())) commaDecHits++;
      }
    }
    if (commaDecHits > 0) diagnostics.decimalComma = true;
  }

  // 3. Quarantine platform preview/test/incomplete rows before auditing
  // CRITICAL FIX: ONLY drop numeric Status=1/2 when platform === 'qualtrics' (never delete generic HR/clinical Status=1/2 rows!)
  const statusCol = headerLower.indexOf('status');
  const finishedCol = headerLower.indexOf('finished');
  const modeCol = headerLower.indexOf('mode');
  const pretestCol = headerLower.indexOf('pretest');
  const qViewerCol = headerLower.indexOf('q_viewer');
  const testerCol = headerLower.indexOf('tester');
  const dispcodeCol = headerLower.indexOf('dispcode');
  const submitdateCol = headerLower.indexOf('submitdate');
  const hasAnySubmitdate = submitdateCol >= 0 && dataRows.some(row => row[submitdateCol].trim() !== '');
  const hasValidUniparkDisp = dispcodeCol >= 0 && dataRows.some(row => {
    const dv = row[dispcodeCol].trim();
    return dv === '31' || dv === '32';
  });

  const originalRowIndices = [];
  const filteredRows = [];

  for (let r = 0; r < dataRows.length; r++) {
    const row = dataRows[r];
    let dropPreview = false;
    if (diagnostics.platform === 'qualtrics') {
      if (statusCol >= 0) {
        const sv = row[statusCol].trim().toLowerCase();
        if (sv === '1' || sv === '2' || sv === 'survey preview' || sv === 'survey test' || sv === 'spam') {
          dropPreview = true;
        }
      }
      if (finishedCol >= 0) {
        const fv = row[finishedCol].trim().toLowerCase();
        if (fv === '0' || fv === 'false') dropPreview = true;
      }
    } else if (statusCol >= 0) {
      // On non-Qualtrics files, ONLY quarantine literal survey preview/test strings (NEVER numeric 1/2!)
      const sv = row[statusCol].trim().toLowerCase();
      if (sv === 'survey preview' || sv === 'survey test') dropPreview = true;
    }

    if (diagnostics.platform === 'sosci_survey') {
      if (finishedCol >= 0 && row[finishedCol].trim() === '0') dropPreview = true;
      if (modeCol >= 0 && /^(?:pretest|admin)$/i.test(row[modeCol].trim())) dropPreview = true;
      if (pretestCol >= 0 && row[pretestCol].trim() === '1') dropPreview = true;
      if (qViewerCol >= 0 && row[qViewerCol].trim() === '1') dropPreview = true;
    }
    if (diagnostics.platform === 'unipark') {
      if (testerCol >= 0 && row[testerCol].trim() === '1') dropPreview = true;
      if (hasValidUniparkDisp && dispcodeCol >= 0) {
        const dv = row[dispcodeCol].trim();
        if (dv !== '31' && dv !== '32') dropPreview = true;
      }
    }
    if (diagnostics.platform === 'limesurvey' && hasAnySubmitdate && submitdateCol >= 0) {
      if (row[submitdateCol].trim() === '') dropPreview = true;
    }

    if (dropPreview) {
      diagnostics.quarantinedPreviewOrIncompleteRows++;
      continue;
    }
    filteredRows.push(row);
    originalRowIndices.push(r + dataStartIdx + preambleOffset + 1); // 1-based original spreadsheet row
  }

  // 4. Two-pass column classification with Sibling-Column Vocabulary Pooling & Custom Scale Detection
  const colMeta = new Array(maxCols);
  const parsedCols = new Array(maxCols); // numeric Float64Array for Likert cols, null otherwise
  const textCandidates = []; // non-numeric, non-meta columns deferred to Pass 4B sibling pooling

  for (let c = 0; c < maxCols; c++) {
    const h = headers[c];
    const hl = headerLower[c];
    const values = filteredRows.map(r => r[c]);
    const nonEmpty = [];
    for (const v of values) {
      const t = v.replace(INVISIBLE_CHARS_RE, '').trim();
      if (EXCEL_ERROR_RE.test(t)) {
        diagnostics.excelFormulaErrorsSanitized++;
      } else if (t !== '' && !MISSING_TOKENS.has(t.toLowerCase())) {
        nonEmpty.push(t);
      }
    }

    // Metadata / ID / platform technical columns (5 languages + SoSci / Unipark / LimeSurvey / Qualtrics / Prolific / SPSS)
    const isTechMeta = (
      hl === 'id' || hl === 'pid' || hl === 'prolific_pid' || hl === 'workerid' || hl === 'mturk_id' ||
      hl === 'respondent_id' || hl === 'respondent id' || hl === 'collector id' || hl === 'responseid' || hl === 'record_id' ||
      hl === 'status' || hl === 'finished' || hl === 'progress' || hl === 'ipaddress' || hl === 'ip address' || hl === 'ipaddr' ||
      hl === 'startdate' || hl === 'enddate' || hl === 'start date' || hl === 'end date' || hl === 'recordeddate' || hl === 'datestamp' || hl === 'submitdate' ||
      hl === 'timestamp' || hl === 'marca temporal' || hl === 'marca de tiempo' || hl === 'carimbo de data/hora' || hl === 'horodateur' || hl === 'cap waktu' || hl === 'zeitstempel' ||
      hl === 'start time' || hl === 'completion time' || hl === 'hora de inicio' || hl === 'hora de finalización' || hl === 'hora de finalizacion' ||
      hl === 'hora de início' || hl === 'hora de conclusão' || hl === 'waktu mulai' || hl === 'waktu selesai' || hl === 'startzeit' || hl === 'fertigstellungszeit' ||
      hl === 'start' || hl === 'end' || hl === '_submission_time' || hl === '_uuid' || hl === '_id' ||
      hl === 'email' || hl === 'e-mail' || hl === 'email address' || hl === 'alamat email' || hl === 'e-mail-adresse' ||
      hl === 'endereço de e-mail' || hl === 'dirección de correo electrónico' || hl === 'correo electrónico' || hl === 'correo electronico' ||
      hl === 'name' || hl === 'nombre' || hl === 'nome' || hl === 'nama' || hl === 'first name' || hl === 'last name' ||
      hl === 'distributionchannel' || hl === 'userlanguage' || hl === 'startlanguage' ||
      hl === 'locationlatitude' || hl === 'locationlongitude' || hl === 'externalreference' || hl === 'externaldatareference' ||
      hl === 'recipientlastname' || hl === 'recipientfirstname' || hl === 'recipientemail' ||
      hl === 'score' || hl === 'skor' || hl === 'punktzahl' || hl === 'pontuação' || hl === 'puntuación' ||
      // SoSci Survey & Unipark & LimeSurvey & SPSS platform columns
      hl === 'case' || hl === 'serial' || hl === 'ref' || hl === 'questnnr' || hl === 'mode' || hl === 'started' || hl === 'lastdata' ||
      hl === 'mailsent' || hl === 'lastpage' || hl === 'maxpage' || hl === 'missing' || hl === 'missrel' || hl === 'time_rsi' || hl === 'deg_time' ||
      hl === 'q_viewer' || hl === 'pretest' || hl === 'lfdn' || hl === 'external_lfdn' || hl === 'tester' || hl === 'dispcode' ||
      hl === 'quality' || hl === 'browser' || hl === 'referer' || hl === 'refurl' || hl === 'datetime' || hl === 'output_mode' ||
      hl === 'javascript' || hl === 'flash' || hl === 'session_id' || hl === 'cleaned' || hl === 'seed' || hl === 'token' || hl === 'filter_$' ||
      /^q_(?:totalduration|recaptchascore|relevantid|ballotbox)/i.test(hl) ||
      /^(?:time\d+|grouptime|questiontime|rts\d)/i.test(hl) ||
      /[._](?:first[._]?click|last[._]?click|page[._]?submit|click[._]?count)$/i.test(hl) ||
      /(?:^|[._])(?:click_?count|click_?under\d+|under\d+s|page_?timer|y1_?n0)(?:$|[._])/i.test(hl)
    );

    // Anchored duration name check (supports Qualtrics, SPSS Durationinseconds, R Duration..in.seconds..x, Goldammer Duration__in_seconds_!)
    const isDurationName = (
      /^duration(?:[\s._]*(?:\(?in[\s._]*seconds\)?|inseconds))?(?:[\s._]*[xy])?$/i.test(hl) ||
      /^(?:duraci[oó]n|dura[çc][aã]o|time_sum|interviewtime|total_?time|elapsed_?time|response_?time)$/i.test(hl) ||
      /^(?:response_?)?(?:time|duration|elapsed)(?:_?(?:sec|secs|s|ms))$/i.test(hl) ||
      hl === 'rt_sec' || hl === 'rt'
    );

    const isGroupName = (
      hl === 'group' || hl === 'grupo' || hl === 'country' || hl === 'pais' || hl === 'país' ||
      hl === 'cultural_group' || hl === 'language' || hl === 'idioma' || hl === 'site' || hl === 'sede' ||
      hl === 'cohort' || hl === 'cohorte' || hl === 'stratum' || hl === 'estrato'
    );

    // Demographic / score denylist (prevents Age, Sex, Edu, Gender_M1F0, Semester, Year, Total, and re-uploaded ca_* / *_rev columns from entering Likert matrix!)
    const isDemographicOrTotalName = (
      /^(?:age|edad|idade|usia|umur|alter|semester|semestre|angkatan|year|tahun|jahr|a[ñn]o|ano|sex|gender|sexo|geschlecht|jenis kelamin|edu|education|educaci[oó]n|educa[çc][aã]o|escolaridad|escolaridade|race|ethnicity|income|ingreso|renda|marital|estado civil|zip|plz|cep|kode pos|total|sum|jumlah|summe|subtotal)$/i.test(hl) ||
      /^(?:gender|sex|age|edu|ca)[_-]/i.test(hl) ||
      /_rev$/i.test(hl)
    );

    // Check REDCap ___1 binary checkbox dummy
    if (/^[a-z0-9_]+___\d+$/i.test(h)) {
      const allBin = nonEmpty.length > 0 && nonEmpty.every(v => v === '0' || v === '1');
      if (allBin) {
        diagnostics.redcapCheckboxColsExcluded.push(h);
        colMeta[c] = { index: c, name: h, role: 'redcap_checkbox', k: 2 };
        continue;
      }
    }

    if (isDurationName) {
      colMeta[c] = { index: c, name: h, role: 'duration' };
      continue;
    }

    if (isTechMeta) {
      colMeta[c] = { index: c, name: h, role: 'meta' };
      continue;
    }

    if (isGroupName) {
      colMeta[c] = { index: c, name: h, role: 'group' };
      continue;
    }

    // Attempt numeric parsing (handling leading/trailing anchors, star ratings, zero-space prefixes, LimeSurvey A1..A10)
    let numHits = 0;
    let leadingHits = 0;
    const rawNums = new Float64Array(filteredRows.length);
    rawNums.fill(NaN);
    const anchorValueMap = new Map();

    for (let r = 0; r < filteredRows.length; r++) {
      const tok = parseNumericToken(values[r], diagnostics.decimalComma);
      if (!tok.isMissing && Number.isFinite(tok.value)) {
        rawNums[r] = tok.value;
        numHits++;
      } else if (!tok.isMissing) {
        const li = extractNumericAnchor(values[r]);
        if (Number.isFinite(li)) {
          rawNums[r] = li;
          leadingHits++;
          const rawS = String(values[r] ?? '').replace(INVISIBLE_CHARS_RE, '').trim();
          if (rawS && !anchorValueMap.has(rawS)) anchorValueMap.set(rawS, li);
        }
      }
    }

    const totalNumRate = nonEmpty.length > 0 ? (numHits + leadingHits) / nonEmpty.length : 0;

    if (totalNumRate >= 0.80 && nonEmpty.length > 0) {
      const colSentinels = new Set();
      // First pass: recode universal extreme sentinels (-99, -98, -88, -77, -66, -55, -999, -9999, 998, 999, 9998, 9999)
      for (let r = 0; r < rawNums.length; r++) {
        const v = rawNums[r];
        if (!Number.isFinite(v)) continue;
        if (SENTINEL_NUMERIC_MISSING.has(v)) {
          colSentinels.add(v);
          rawNums[r] = NaN;
          diagnostics.sentinelMissingRecoded++;
        }
      }

      // Second pass: check whether remaining values are a small scale, WITHOUT destroying bipolar scales (-2..+2, -3..+3)!
      const validVals = [];
      let hasNegTwoOrBelow = false;
      let hasZero = false;
      for (let r = 0; r < rawNums.length; r++) {
        const v = rawNums[r];
        if (Number.isFinite(v)) {
          validVals.push(v);
          if (v <= -2 && v >= -5) hasNegTwoOrBelow = true;
          if (v === 0) hasZero = true;
        }
      }
      const inRangeCount = validVals.filter(v => v >= -5 && v <= 11).length;
      const likelySmallScale = validVals.length > 0 && (inRangeCount / validVals.length) >= 0.75;
      const isBipolarScale = hasNegTwoOrBelow || (hasZero && validVals.includes(-1));
      const allowNeg1Sentinel = diagnostics.platform === 'sosci_survey' || diagnostics.platform === 'unipark';

      if (likelySmallScale) {
        for (let r = 0; r < rawNums.length; r++) {
          const v = rawNums[r];
          if (!Number.isFinite(v)) continue;
          const isNeg1Sentinel = (v === -1 && allowNeg1Sentinel && !isBipolarScale);
          const isSoSciNeg2 = (diagnostics.platform === 'sosci_survey' && v === -2 && !hasZero);
          if (v === 99 || v === 98 || v === 88 || v === 77 || v === -9 || isNeg1Sentinel || isSoSciNeg2) {
            colSentinels.add(v);
            rawNums[r] = NaN;
            diagnostics.sentinelMissingRecoded++;
          }
        }
      }

      // Check distinct values & variance to decide Likert item vs demographic/continuous/meta
      let minV = Infinity, maxV = -Infinity;
      let isAllInt = true;
      const uniq = new Set();
      for (let r = 0; r < rawNums.length; r++) {
        const v = rawNums[r];
        if (!Number.isFinite(v)) continue;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
        if (Math.abs(v - Math.round(v)) > 1e-9) isAllInt = false;
        uniq.add(v);
      }

      const sentList = colSentinels.size > 0 ? Array.from(colSentinels).sort((a, b) => a - b) : undefined;
      const valMapObj = anchorValueMap.size > 0 ? Object.fromEntries(anchorValueMap.entries()) : undefined;

      if (isDemographicOrTotalName) {
        colMeta[c] = { index: c, name: h, role: 'numeric_other', min: minV, max: maxV };
        parsedCols[c] = rawNums;
      } else if (uniq.size <= 1) {
        diagnostics.zeroVarianceCols.push(h);
        colMeta[c] = { index: c, name: h, role: 'item_zero_var', min: minV, max: maxV, k: 1, valueMap: valMapObj, sentinelsRecoded: sentList };
        parsedCols[c] = rawNums;
      } else if (minV >= -5 && maxV <= 11 && uniq.size <= 11 && maxV - minV <= 10 && isAllInt) {
        const k = Math.round(maxV - minV) + 1;
        colMeta[c] = {
          index: c, name: h, role: 'item', min: minV, max: maxV, k,
          leadingAnchorParsed: leadingHits > 0,
          valueMap: valMapObj,
          sentinelsRecoded: sentList
        };
        parsedCols[c] = rawNums;
      } else if (minV >= -5 && maxV <= 11 && uniq.size <= 15 && maxV - minV <= 10) {
        // Decimal Likert (e.g. EU comma decimals 3,5)
        colMeta[c] = { index: c, name: h, role: 'item', min: minV, max: maxV, k: Math.round(maxV - minV) + 1, valueMap: valMapObj, sentinelsRecoded: sentList };
        parsedCols[c] = rawNums;
      } else {
        colMeta[c] = { index: c, name: h, role: 'numeric_other', min: minV, max: maxV };
        parsedCols[c] = rawNums;
      }
      continue;
    }

    // Detect Google Forms multi-select checkbox comma-joined strings BEFORE text-Likert pooling
    const commaRows = nonEmpty.filter(v => v.includes(','));
    if (commaRows.length >= Math.max(3, nonEmpty.length * 0.25)) {
      const tokenFreq = new Map();
      let totalTokens = 0;
      for (const v of nonEmpty) {
        for (const part of v.split(',')) {
          const p = part.trim();
          if (p) {
            tokenFreq.set(p, (tokenFreq.get(p) || 0) + 1);
            totalTokens++;
          }
        }
      }
      const avgTokenLen = nonEmpty.reduce((s, v) => s + v.length, 0) / Math.max(1, nonEmpty.length);
      if (tokenFreq.size <= 20 && totalTokens > nonEmpty.length * 1.1 && avgTokenLen < 90) {
        diagnostics.multiSelectColsExcluded.push(h);
        colMeta[c] = { index: c, name: h, role: 'multi_select' };
        continue;
      }
    }

    // Defer remaining text columns to Pass 4B (Sibling-Column Vocabulary Pooling + Fuzzy Typo + Custom Scale Detection)
    const normMapSample = new Map();
    for (const s of nonEmpty) {
      const nl = normLabel(s);
      if (nl && !MISSING_TOKENS.has(nl) && !normMapSample.has(nl)) normMapSample.set(nl, s);
    }
    textCandidates.push({
      c,
      h,
      hl,
      values,
      nonEmpty,
      uniqueNorm: new Set(normMapSample.keys()),
      normToRaw: normMapSample,
      isDemographicOrTotalName
    });
  }

  // Pass 4B: Cluster sibling text columns sharing >= 50% label vocabulary (fixes Q12 missing "Neutral" collapsing 5-pt -> 4-pt!)
  const poolEligible = textCandidates.filter(tc => tc.uniqueNorm.size >= 1 && tc.uniqueNorm.size <= 11 && !tc.isDemographicOrTotalName);
  const parent = poolEligible.map((_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };

  for (let i = 0; i < poolEligible.length; i++) {
    const sA = poolEligible[i].uniqueNorm;
    for (let j = i + 1; j < poolEligible.length; j++) {
      const sB = poolEligible[j].uniqueNorm;
      let shared = 0;
      for (const lbl of sA) if (sB.has(lbl)) shared++;
      const minSz = Math.min(sA.size, sB.size);
      const overlap = shared / Math.max(1, minSz);
      if (overlap >= 0.50 && (shared >= 2 || (minSz <= 2 && shared === 1))) {
        union(i, j);
      }
    }
  }

  const clusters = new Map();
  for (let i = 0; i < poolEligible.length; i++) {
    const r = find(i);
    let arr = clusters.get(r);
    if (!arr) { arr = []; clusters.set(r, arr); }
    arr.push(poolEligible[i]);
  }

  const resolvedCols = new Set();
  const applyLikertToCol = (tc, likertMap, fromPool) => {
    const mapped = new Float64Array(filteredRows.length);
    mapped.fill(NaN);
    const colUniqVals = new Set();
    const colValueMap = new Map();
    for (let r = 0; r < filteredRows.length; r++) {
      const rawCell = String(tc.values[r] ?? '').replace(INVISIBLE_CHARS_RE, '').trim();
      const key = normLabel(rawCell);
      const v = lookupLexiconVal(likertMap.map, key);
      if (v !== undefined) {
        mapped[r] = v;
        colUniqVals.add(v);
        if (rawCell && !colValueMap.has(rawCell)) colValueMap.set(rawCell, v);
      }
    }
    // Log fuzzy typo corrections specific to labels actually appearing in this column
    if (likertMap.fuzzyMatches && likertMap.fuzzyMatches.length > 0) {
      for (const fm of likertMap.fuzzyMatches) {
        if (tc.uniqueNorm.has(fm.norm)) {
          diagnostics.fuzzyTypoCorrections.push({
            column: tc.h,
            raw: tc.normToRaw.get(fm.norm) || fm.norm,
            matched: fm.matched,
            rank: fm.rank,
            distance: fm.distance
          });
        }
      }
    }
    const minVal = likertMap.minVal ?? 1;
    const maxVal = minVal + likertMap.k - 1;
    const valMapObj = colValueMap.size > 0 ? Object.fromEntries(colValueMap.entries()) : undefined;
    if (colUniqVals.size <= 1) {
      diagnostics.zeroVarianceCols.push(tc.h);
      colMeta[tc.c] = {
        index: tc.c, name: tc.h, role: 'item_zero_var', min: minVal, max: maxVal, k: likertMap.k,
        textLikertMapping: likertMap.lexicon, pooledFromSiblings: fromPool, valueMap: valMapObj
      };
      parsedCols[tc.c] = mapped;
    } else {
      colMeta[tc.c] = {
        index: tc.c, name: tc.h, role: 'item', min: minVal, max: maxVal, k: likertMap.k,
        textLikertMapping: likertMap.lexicon,
        descendingPolarity: likertMap.descending === true,
        pooledFromSiblings: fromPool,
        valueMap: valMapObj
      };
      if (likertMap.descending) diagnostics.warnings.push(`DESCENDING_SCALE_DETECTED:${tc.h}`);
      parsedCols[tc.c] = mapped;
    }
    resolvedCols.add(tc.c);
  };

  for (const members of clusters.values()) {
    if (members.length >= 2) {
      const pooledStrings = [];
      for (const m of members) {
        for (const s of m.nonEmpty) pooledStrings.push(s);
      }
      const pooledMap = detectLikertMapping(pooledStrings);
      if (pooledMap) {
        let helpedAny = false;
        for (const m of members) {
          const solo = detectLikertMapping(m.nonEmpty);
          const inherited = !solo || solo.k !== pooledMap.k;
          if (inherited) helpedAny = true;
          applyLikertToCol(m, pooledMap, inherited);
        }
        if (helpedAny) diagnostics.siblingPoolsResolved++;
        continue;
      }
    }
    // Single-column or unmapped cluster: attempt per-column standard lexicon detection
    for (const m of members) {
      const soloMap = detectLikertMapping(m.nonEmpty);
      if (soloMap) {
        applyLikertToCol(m, soloMap, false);
      }
    }
  }

  if (diagnostics.fuzzyTypoCorrections.length > 0) {
    diagnostics.warnings.push('FUZZY_LIKERT_TYPOS_RECOVERED');
  }

  // Pass 4C: Custom Invented Scale Detection (only for sibling clusters >= 2 sharing 3..7 unrecognized text labels!)
  const customUnrecognized = textCandidates.filter(tc => {
    if (resolvedCols.has(tc.c) || tc.isDemographicOrTotalName) return false;
    const cov = filteredRows.length > 0 ? tc.nonEmpty.length / filteredRows.length : 0;
    const avgLen = tc.nonEmpty.reduce((s, v) => s + v.length, 0) / Math.max(1, tc.nonEmpty.length);
    return tc.uniqueNorm.size >= 3 && tc.uniqueNorm.size <= 7 && cov >= 0.80 && avgLen <= 45;
  });

  if (customUnrecognized.length >= 2) {
    const cParent = customUnrecognized.map((_, i) => i);
    const cFind = (x) => (cParent[x] === x ? x : (cParent[x] = cFind(cParent[x])));
    const cUnion = (a, b) => { const ra = cFind(a), rb = cFind(b); if (ra !== rb) cParent[ra] = rb; };
    for (let i = 0; i < customUnrecognized.length; i++) {
      const sA = customUnrecognized[i].uniqueNorm;
      for (let j = i + 1; j < customUnrecognized.length; j++) {
        const sB = customUnrecognized[j].uniqueNorm;
        let shared = 0;
        for (const lbl of sA) if (sB.has(lbl)) shared++;
        if (shared >= 2 && shared / Math.min(sA.size, sB.size) >= 0.50) cUnion(i, j);
      }
    }
    const cGroups = new Map();
    for (let i = 0; i < customUnrecognized.length; i++) {
      const r = cFind(i);
      let arr = cGroups.get(r);
      if (!arr) { arr = []; cGroups.set(r, arr); }
      arr.push(customUnrecognized[i]);
    }
    for (const grp of cGroups.values()) {
      if (grp.length < 2) continue;
      const labelSet = new Map();
      for (const tc of grp) {
        for (const [nl, rawSample] of tc.normToRaw.entries()) {
          if (!labelSet.has(nl)) labelSet.set(nl, rawSample);
        }
      }
      const labelsArr = Array.from(labelSet.values());
      const colNames = grp.map(tc => tc.h);
      const colIndices = grp.map(tc => tc.c);
      diagnostics.customLikertGroups.push({ columns: colNames, colIndices, labels: labelsArr, count: colNames.length });
      for (const tc of grp) {
        colMeta[tc.c] = { index: tc.c, name: tc.h, role: 'custom_likert_candidate', candidateLabels: labelsArr };
        resolvedCols.add(tc.c);
      }
    }
    if (diagnostics.customLikertGroups.length > 0) {
      diagnostics.warnings.push('CUSTOM_UNRECOGNIZED_LIKERT_DETECTED');
    }
  }

  // Pass 4D: Fallback classification for remaining text columns (group_candidate / open_text / meta)
  for (const tc of textCandidates) {
    if (resolvedCols.has(tc.c)) continue;
    const avgLen = tc.nonEmpty.reduce((s, v) => s + v.length, 0) / Math.max(1, tc.nonEmpty.length);
    if (tc.uniqueNorm.size >= 2 && tc.uniqueNorm.size <= 12 && avgLen <= 25 && tc.nonEmpty.length >= 10) {
      colMeta[tc.c] = { index: tc.c, name: tc.h, role: 'group_candidate' };
    } else if (avgLen >= 10 || tc.hl.includes('open') || tc.hl.includes('comment') || tc.hl.includes('coment') || tc.hl.includes('feedback') || tc.hl.includes('text') || tc.hl.includes('texto')) {
      colMeta[tc.c] = { index: tc.c, name: tc.h, role: 'open_text' };
    } else {
      colMeta[tc.c] = { index: tc.c, name: tc.h, role: 'meta' };
    }
  }

  // 5. Compute response durations (Qualtrics/SoSci/LimeSurvey Duration > KoBo/MS Forms/SurveyMonkey end-start)
  let durations = null;
  const durCol = colMeta.find(c => c.role === 'duration');
  const startIdx = headerLower.findIndex(h =>
    h === 'start' || h === 'start time' || h === 'hora de inicio' || h === 'hora de início' ||
    h === 'waktu mulai' || h === 'startzeit' || h === 'startdate' || h === 'start date'
  );
  const endIdx = headerLower.findIndex(h =>
    h === 'end' || h === 'completion time' || h === 'hora de finalización' || h === 'hora de finalizacion' ||
    h === 'hora de conclusão' || h === 'waktu selesai' || h === 'fertigstellungszeit' || h === 'enddate' || h === 'end date' || h === 'datestamp'
  );
  const koboSubIdx = headerLower.indexOf('_submission_time');

  if (durCol) {
    durations = new Float64Array(filteredRows.length);
    for (let r = 0; r < filteredRows.length; r++) {
      const tok = parseNumericToken(filteredRows[r][durCol.index], diagnostics.decimalComma);
      const val = tok.value;
      if (!Number.isFinite(val) || val <= 0) {
        durations[r] = NaN;
        if (!tok.isMissing) diagnostics.invalidNonPositiveRtCount++;
      } else {
        durations[r] = val;
      }
    }
    diagnostics.durationSource = durCol.name;
    diagnostics.rtStatus = 'ACTIVE';
  } else if (startIdx >= 0 && endIdx >= 0) {
    const startOrder = inferColumnDateOrder(filteredRows.map(r => r[startIdx]));
    const endOrder = inferColumnDateOrder(filteredRows.map(r => r[endIdx]));
    const colOrder = (startOrder === 'MDY' || endOrder === 'MDY') ? 'MDY' : 'DMY';
    durations = new Float64Array(filteredRows.length);
    for (let r = 0; r < filteredRows.length; r++) {
      const t0 = parseTimestampSeconds(filteredRows[r][startIdx], colOrder);
      const t1 = parseTimestampSeconds(filteredRows[r][endIdx], colOrder);
      if (!Number.isFinite(t0) || !Number.isFinite(t1)) {
        durations[r] = NaN;
        diagnostics.invalidNonPositiveRtCount++;
      } else {
        const diff = t1 - t0;
        if (diff <= 0) {
          durations[r] = NaN;
          diagnostics.invalidNonPositiveRtCount++;
          if (diff < 0) diagnostics.clockSkewNegativeRtCount++;
        } else {
          durations[r] = diff;
        }
      }
    }
    diagnostics.durationSource = `${headers[endIdx]} - ${headers[startIdx]}`;
    diagnostics.rtStatus = 'ACTIVE';

    // KoBo bulk offline sync clustering check on _submission_time
    if (koboSubIdx >= 0 && filteredRows.length >= 10) {
      const subOrder = inferColumnDateOrder(filteredRows.map(r => r[koboSubIdx]));
      const subTs = filteredRows.map(r => parseTimestampSeconds(r[koboSubIdx], subOrder)).filter(Number.isFinite).sort((a, b) => a - b);
      let closePairs = 0;
      for (let i = 1; i < subTs.length; i++) {
        if (subTs[i] - subTs[i - 1] <= 120) closePairs++;
      }
      if (subTs.length >= 5 && closePairs / (subTs.length - 1) >= 0.5) {
        diagnostics.koboBulkSyncWarning = true;
        diagnostics.warnings.push('KOBO_BULK_OFFLINE_SYNC_DETECTED');
      }
    }
  } else {
    diagnostics.rtStatus = 'DISABLED_NO_DURATION';
  }

  // Pass 4E: Harmonize observed-subset scale widths (prevents 5-pt items with 0 responses at an endpoint from splitting into fake 4-pt scales & corrupting reverse coding!)
  const anchorItems = colMeta.filter(c => c && c.role === 'item' && c.leadingAnchorParsed && c.valueMap);
  if (anchorItems.length >= 2) {
    const aKeys = anchorItems.map(c => new Set(Object.keys(c.valueMap).map(k => normLabel(k))));
    const aParent = anchorItems.map((_, i) => i);
    const aFind = (x) => (aParent[x] === x ? x : (aParent[x] = aFind(aParent[x])));
    const aUnion = (a, b) => { const ra = aFind(a), rb = aFind(b); if (ra !== rb) aParent[ra] = rb; };
    for (let i = 0; i < anchorItems.length; i++) {
      for (let j = i + 1; j < anchorItems.length; j++) {
        let shared = 0;
        for (const k of aKeys[i]) if (aKeys[j].has(k)) shared++;
        const minSz = Math.min(aKeys[i].size, aKeys[j].size);
        if (minSz >= 2 && shared / minSz >= 0.50) aUnion(i, j);
      }
    }
    const aClusters = new Map();
    for (let i = 0; i < anchorItems.length; i++) {
      const r = aFind(i);
      if (!aClusters.has(r)) aClusters.set(r, []);
      aClusters.get(r).push(anchorItems[i]);
    }
    for (const members of aClusters.values()) {
      if (members.length < 2) continue;
      let poolMin = Infinity, poolMax = -Infinity;
      const poolMap = {};
      for (const m of members) {
        if (Number.isFinite(m.min) && m.min < poolMin) poolMin = m.min;
        if (Number.isFinite(m.max) && m.max > poolMax) poolMax = m.max;
        if (m.valueMap) Object.assign(poolMap, m.valueMap);
      }
      const poolK = Math.round(poolMax - poolMin) + 1;
      if (Number.isFinite(poolMin) && Number.isFinite(poolMax) && poolK >= 2 && poolK <= 11) {
        let harmonized = false;
        for (const m of members) {
          if (m.min !== poolMin || m.max !== poolMax || m.k !== poolK) {
            m.min = poolMin;
            m.max = poolMax;
            m.k = poolK;
            m.pooledFromSiblings = true;
            m.valueMap = { ...poolMap };
            harmonized = true;
          }
        }
        if (harmonized) diagnostics.siblingPoolsResolved = (diagnostics.siblingPoolsResolved || 0) + 1;
      }
    }
  }

  // Also harmonize pure numeric items whose observed [min, max] is a strict subset of a dominant (>=60%) numeric scale
  const pureNumItems = colMeta.filter(c => c && c.role === 'item' && !c.textLikertMapping && !c.leadingAnchorParsed && Number.isFinite(c.min) && Number.isFinite(c.max));
  if (pureNumItems.length >= 4) {
    const rangeCounts = new Map();
    for (const m of pureNumItems) {
      const key = `${m.min}..${m.max}`;
      rangeCounts.set(key, (rangeCounts.get(key) || 0) + 1);
    }
    let domKey = null, domCnt = 0;
    for (const [k, cnt] of rangeCounts.entries()) {
      if (cnt > domCnt) { domCnt = cnt; domKey = k; }
    }
    if (domKey && domCnt / pureNumItems.length >= 0.60) {
      const [dMin, dMax] = domKey.split('..').map(Number);
      const dK = Math.round(dMax - dMin) + 1;
      if (dK >= 4) {
        for (const m of pureNumItems) {
          if (m.k < dK && m.min >= dMin && m.max <= dMax) {
            m.min = dMin;
            m.max = dMax;
            m.k = dK;
            m.pooledFromSiblings = true;
          }
        }
      }
    }
  }

  return buildParsedDatasetPayload({
    headers,
    questionLabels,
    colMeta,
    parsedCols,
    filteredRows,
    originalRowIndices,
    durations,
    diagnostics
  });
}

function buildParsedDatasetPayload({
  headers,
  questionLabels,
  colMeta,
  parsedCols,
  filteredRows,
  originalRowIndices,
  durations,
  diagnostics,
  groupColOverride = undefined,
  openTextIndicesOverride = undefined
}) {
  const itemCols = colMeta.filter(c => c && c.role === 'item');
  const p = itemCols.length;
  const keepIndices = [];
  let quarantinedAllMissing = 0;

  for (let r = 0; r < filteredRows.length; r++) {
    if (p > 0) {
      let obs = 0;
      for (let j = 0; j < p; j++) {
        const arr = parsedCols[itemCols[j].index];
        if (arr && Number.isFinite(arr[r])) obs++;
      }
      if (obs === 0) {
        quarantinedAllMissing++;
        continue;
      }
    }
    keepIndices.push(r);
  }
  diagnostics.quarantinedAllMissingRows = quarantinedAllMissing;

  const n = keepIndices.length;
  const rawMatrix = new Float64Array(n * p);
  for (let i = 0; i < n; i++) {
    const r = keepIndices[i];
    const base = i * p;
    for (let j = 0; j < p; j++) {
      rawMatrix[base + j] = parsedCols[itemCols[j].index][r];
    }
  }

  const finalDurations = durations ? new Float64Array(n) : null;
  if (finalDurations) {
    for (let i = 0; i < n; i++) finalDurations[i] = durations[keepIndices[i]];
  }

  const openTextCols = openTextIndicesOverride !== undefined
    ? openTextIndicesOverride.map(idx => colMeta[idx]).filter(Boolean)
    : colMeta.filter(c => c && c.role === 'open_text');
  const openTexts = openTextCols.length > 0
    ? keepIndices.map(r => openTextCols.map(c => filteredRows[r][c.index]).join(' ').trim())
    : null;

  let groupCol;
  if (groupColOverride === null) {
    groupCol = null;
  } else if (typeof groupColOverride === 'number' && colMeta[groupColOverride]) {
    groupCol = colMeta[groupColOverride];
  } else {
    groupCol = colMeta.find(c => c && c.role === 'group') || colMeta.find(c => c && c.role === 'group_candidate') || null;
  }
  const groups = groupCol ? keepIndices.map(r => filteredRows[r][groupCol.index].trim() || 'Unknown') : null;

  const keptRows = keepIndices.map(r => filteredRows[r]);
  const keptRowNumbers = keepIndices.map(r => originalRowIndices[r]);

  // Post-matrix micro-diagnostics: mixed scale widths & exact non-flat double-submission detector
  const kCounts = {};
  for (const ic of itemCols) {
    if (Number.isFinite(ic.k)) kCounts[ic.k] = (kCounts[ic.k] || 0) + 1;
  }
  const distinctK = Object.keys(kCounts).map(Number).sort((a, b) => a - b);
  diagnostics.mixedScaleWidths = { detected: distinctK.length >= 2, distinctK, counts: kCounts };
  diagnostics.warnings = (diagnostics.warnings || []).filter(
    w => w !== 'MIXED_SCALE_WIDTHS_DETECTED' && w !== 'EXACT_DUPLICATE_SUBMISSION_ROWS_DETECTED'
  );
  if (distinctK.length >= 2) diagnostics.warnings.push('MIXED_SCALE_WIDTHS_DETECTED');

  diagnostics.exactDuplicateResponseRows = [];
  if (p >= 10 && n >= 2) {
    const seenVec = new Map();
    for (let i = 0; i < n; i++) {
      const base = i * p;
      let obs = 0;
      const uniqV = new Set();
      const parts = new Array(p);
      for (let j = 0; j < p; j++) {
        const v = rawMatrix[base + j];
        if (Number.isFinite(v)) {
          obs++;
          uniqV.add(v);
          parts[j] = String(v);
        } else {
          parts[j] = '';
        }
      }
      if (obs >= 10 && uniqV.size >= 2) {
        const key = parts.join(',');
        if (seenVec.has(key)) {
          const firstIdx = seenVec.get(key);
          diagnostics.exactDuplicateResponseRows.push({
            rowIndex: i,
            duplicateOfRowIndex: firstIdx,
            originalRowNumber: keptRowNumbers[i],
            duplicateOfOriginalRowNumber: keptRowNumbers[firstIdx]
          });
        } else {
          seenVec.set(key, i);
        }
      }
    }
    if (diagnostics.exactDuplicateResponseRows.length > 0) {
      diagnostics.warnings.push('EXACT_DUPLICATE_SUBMISSION_ROWS_DETECTED');
    }
  }

  return {
    headers,
    questionLabels,
    colMeta,
    itemCols,
    n,
    p,
    rawMatrix,
    durations: finalDurations,
    openTexts,
    openTextCols,
    groupCol,
    groups,
    rows: keptRows,
    originalRowNumbers: keptRowNumbers,
    diagnostics,
    // Internal retained snapshots enabling zero-loss user overrides (custom scale mapping, column toggles, duplicate review)
    _filteredRows: filteredRows,
    _filteredOriginalRowNumbers: originalRowIndices,
    _parsedCols: parsedCols,
    _durations: durations,
    _keepIndices: keepIndices
  };
}

/**
 * Applies interactive user schema overrides without re-parsing the raw file:
 *  - customScaleMaps: [{ colIndices: number[], labelToValue: Record<string, number> }]
 *  - excludeItemIndices: number[] (e.g., unchecking embedded attention checks / IDs)
 *  - includeItemIndices: number[] (promoting numeric columns back to active Likert items)
 *  - undoTypoCorrections: [{ column: string, raw: string }] (sets specific fuzzy-matched cells to NaN)
 *  - groupColIndex: number | null (explicit group column override)
 *  - durationColIndex: number | null (explicit duration column override or null to disable RT)
 *  - openTextColIndices: number[] (explicit open-text columns)
 */
export function applyDatasetOverrides(parsedDataset, overrides = {}) {
  const filteredRows = parsedDataset._filteredRows || parsedDataset.rows || [];
  const originalRowIndices = parsedDataset._filteredOriginalRowNumbers || parsedDataset.originalRowNumbers || filteredRows.map((_, i) => i + 2);
  const headers = parsedDataset.headers || [];
  const colMeta = (parsedDataset.colMeta || []).map(c => (c ? { ...c } : c));
  const parsedCols = (parsedDataset._parsedCols || new Array(headers.length)).map(arr => (arr ? new Float64Array(arr) : null));
  const diagnostics = {
    ...(parsedDataset.diagnostics || {}),
    warnings: [...((parsedDataset.diagnostics && parsedDataset.diagnostics.warnings) || [])],
    customLikertGroups: [...((parsedDataset.diagnostics && parsedDataset.diagnostics.customLikertGroups) || [])],
    fuzzyTypoCorrections: [...((parsedDataset.diagnostics && parsedDataset.diagnostics.fuzzyTypoCorrections) || [])],
    userOverridesApplied: true
  };

  // 1. Apply custom user-ordered Likert mappings (completes custom_likert_candidate loop!)
  const mappedCustomColSet = new Set();
  if (Array.isArray(overrides.customScaleMaps)) {
    for (const cm of overrides.customScaleMaps) {
      if (!cm || !Array.isArray(cm.colIndices) || !cm.labelToValue) continue;
      const normMap = new Map();
      let minVal = Infinity, maxVal = -Infinity;
      for (const [lbl, val] of Object.entries(cm.labelToValue)) {
        const num = Number(val);
        if (!Number.isFinite(num)) continue;
        normMap.set(normLabel(lbl), num);
        if (num < minVal) minVal = num;
        if (num > maxVal) maxVal = num;
      }
      if (normMap.size < 2) continue;
      const k = Math.round(maxVal - minVal) + 1;
      for (const c of cm.colIndices) {
        if (c < 0 || c >= headers.length) continue;
        const mapped = new Float64Array(filteredRows.length);
        mapped.fill(NaN);
        const uniq = new Set();
        const rawValMap = new Map();
        for (let r = 0; r < filteredRows.length; r++) {
          const rawCell = String(filteredRows[r][c] ?? '').replace(INVISIBLE_CHARS_RE, '').trim();
          const key = normLabel(rawCell);
          if (normMap.has(key)) {
            const v = normMap.get(key);
            mapped[r] = v;
            uniq.add(v);
            if (rawCell && !rawValMap.has(rawCell)) rawValMap.set(rawCell, v);
          }
        }
        parsedCols[c] = mapped;
        colMeta[c] = {
          ...(colMeta[c] || { index: c, name: headers[c] }),
          role: uniq.size <= 1 ? 'item_zero_var' : 'item',
          min: minVal,
          max: maxVal,
          k,
          textLikertMapping: 'custom_user_mapped',
          valueMap: Object.fromEntries(rawValMap.entries())
        };
        mappedCustomColSet.add(c);
      }
    }
    if (mappedCustomColSet.size > 0) {
      diagnostics.customLikertGroups = diagnostics.customLikertGroups.filter(
        g => !g.colIndices || !g.colIndices.every(ci => mappedCustomColSet.has(ci))
      );
      if (diagnostics.customLikertGroups.length === 0) {
        diagnostics.warnings = diagnostics.warnings.filter(w => w !== 'CUSTOM_UNRECOGNIZED_LIKERT_DETECTED');
      }
    }
  }

  // 2. Undo specific fuzzy typo corrections if requested by user
  if (Array.isArray(overrides.undoTypoCorrections) && overrides.undoTypoCorrections.length > 0) {
    const undoSet = new Set(overrides.undoTypoCorrections.map(u => `${u.column}::${normLabel(u.raw)}`));
    for (const u of overrides.undoTypoCorrections) {
      const c = headers.indexOf(u.column);
      if (c < 0 || !parsedCols[c]) continue;
      const targetKey = normLabel(u.raw);
      for (let r = 0; r < filteredRows.length; r++) {
        if (normLabel(filteredRows[r][c]) === targetKey) parsedCols[c][r] = NaN;
      }
      if (colMeta[c] && colMeta[c].valueMap) {
        const nextMap = { ...colMeta[c].valueMap };
        for (const k of Object.keys(nextMap)) {
          if (normLabel(k) === targetKey) delete nextMap[k];
        }
        colMeta[c].valueMap = nextMap;
      }
    }
    diagnostics.fuzzyTypoCorrections = diagnostics.fuzzyTypoCorrections.filter(
      ft => !undoSet.has(`${ft.column}::${normLabel(ft.raw)}`)
    );
  }

  // 3. Column item include/exclude overrides (e.g., unchecking attention checks)
  if (Array.isArray(overrides.excludeItemIndices)) {
    for (const c of overrides.excludeItemIndices) {
      if (colMeta[c] && (colMeta[c].role === 'item' || colMeta[c].role === 'custom_likert_candidate')) {
        colMeta[c].role = 'excluded_by_user';
      }
    }
  }
  if (Array.isArray(overrides.includeItemIndices)) {
    for (const c of overrides.includeItemIndices) {
      if (!colMeta[c]) continue;
      if (!parsedCols[c]) {
        const arr = new Float64Array(filteredRows.length);
        arr.fill(NaN);
        let minV = Infinity, maxV = -Infinity;
        const uniq = new Set();
        for (let r = 0; r < filteredRows.length; r++) {
          const tok = parseNumericToken(filteredRows[r][c], diagnostics.decimalComma);
          const v = Number.isFinite(tok.value) ? tok.value : extractNumericAnchor(filteredRows[r][c]);
          if (Number.isFinite(v)) {
            arr[r] = v;
            uniq.add(v);
            if (v < minV) minV = v;
            if (v > maxV) maxV = v;
          }
        }
        if (uniq.size >= 2) {
          parsedCols[c] = arr;
          colMeta[c].min = minV;
          colMeta[c].max = maxV;
          colMeta[c].k = Math.round(maxV - minV) + 1;
        }
      }
      if (parsedCols[c]) colMeta[c].role = 'item';
    }
  }

  // 4. Optional Duration column override
  let durations = parsedDataset._durations !== undefined ? parsedDataset._durations : null;
  if (overrides.durationColIndex === null) {
    durations = null;
    diagnostics.durationSource = null;
    diagnostics.rtStatus = 'DISABLED_BY_USER';
  } else if (typeof overrides.durationColIndex === 'number' && overrides.durationColIndex >= 0 && overrides.durationColIndex < headers.length) {
    const dc = overrides.durationColIndex;
    durations = new Float64Array(filteredRows.length);
    for (let r = 0; r < filteredRows.length; r++) {
      const tok = parseNumericToken(filteredRows[r][dc], diagnostics.decimalComma);
      durations[r] = Number.isFinite(tok.value) && tok.value > 0 ? tok.value : NaN;
    }
    diagnostics.durationSource = headers[dc];
    diagnostics.rtStatus = 'ACTIVE';
  }

  return buildParsedDatasetPayload({
    headers,
    questionLabels: parsedDataset.questionLabels,
    colMeta,
    parsedCols,
    filteredRows,
    originalRowIndices,
    durations,
    diagnostics,
    groupColOverride: overrides.groupColIndex,
    openTextIndicesOverride: overrides.openTextColIndices
  });
}

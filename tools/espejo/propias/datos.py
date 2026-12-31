"""Datos abiertos: misma página en inglés, portugués y francés. Archivos, tamaños y huellas SHA-256 son los publicados."""
import re, html
D = {
'en': dict(u='/en/datasets/', t='Open Spanish Psychometric Datasets (CSV, CC BY) | BIVEC', d='Download four open CSV files with Spanish-language norms: PHQ-9 and GAD-7, Big Five, careers and burnout. With SHA-256, licence and Python/R code.', c='Open data', h='Open psychometric datasets in Spanish', p='Four free CSV files with norms and studies from Spanish-speaking people. They contain only group totals, never one person’s answers.',
 b='Download', cs='Copy SHA-256', ok='Copied', lic='Licence', tam='Size', est='What it is for', col='Columns', co='Load the files in Python or R', cc='Copy the code', ci='How to cite', av='These norms describe Spanish-speaking samples. Do not use them to score people who answered in English. The answers given to the English tests on this site are kept in a separate database and have not been published yet.',
 x=[('PHQ-9, PHQ-8 and GAD-7 norms (N = 275,908)', 'Percentiles, means and PROMIS T equivalents for Peru, Colombia, Mexico, US Hispanic people and reference groups. The manual also analyses 64,745 people from Spain.', 'Compare a sample, teach how norms work or repeat the tables in your own code.'), ('Big Five norms, IPIP-NEO-120 (N = 2,518)', 'Means, standard deviations and reliability of the five traits in 15 Spanish-speaking countries, overall and by sex. It is an online convenience sample.', 'Turn raw scores in Spanish into T scores and check the reliability you should expect.'), ('Careers and interests in 22 countries', '24 career families linked to Holland codes, ISCED-F, ISCO-08 and O*NET, with official salary references where they exist.', 'Build career guidance tools or link interests with jobs.'), ('Burnout CBI-19: reliability in 22 reports', 'Means, deviations and Cronbach’s alpha from 22 reports with Spanish-speaking workers, with verified DOIs and R code.', 'Repeat the meta-analysis or add your own study.')]),
'pt': dict(u='/pt/dados-abertos/', t='Dados Abertos de Psicometria em Espanhol (CSV) | BIVEC', d='Baixe quatro arquivos CSV abertos com normas de quem fala espanhol: PHQ-9 e GAD-7, Big Five, carreiras e burnout. Com SHA-256, licença e código Python/R.', c='Dados abertos', h='Dados abertos de psicometria em espanhol', p='Quatro arquivos CSV grátis com normas e estudos de pessoas que falam espanhol. Eles trazem só totais de grupos, nunca as respostas de uma pessoa.',
 b='Baixar', cs='Copiar SHA-256', ok='Copiado', lic='Licença', tam='Tamanho', est='Para que serve', col='Colunas', co='Abrir os arquivos em Python ou R', cc='Copiar o código', ci='Como citar', av='Estas normas descrevem amostras que falam espanhol. Não use para pontuar quem respondeu em português. As respostas dadas aos testes em português deste site ficam em uma base separada e ainda não foram publicadas.',
 x=[('Normas do PHQ-9, PHQ-8 e GAD-7 (N = 275.908)', 'Percentis, médias e equivalência PROMIS T para Peru, Colômbia, México, hispânicos dos EUA e grupos de referência. O manual também analisa 64.745 pessoas da Espanha.', 'Comparar uma amostra, ensinar como funcionam as normas ou refazer as tabelas no seu código.'), ('Normas do Big Five, IPIP-NEO-120 (N = 2.518)', 'Médias, desvios e confiabilidade dos cinco fatores em 15 países de língua espanhola, no total e por sexo. É uma amostra online por conveniência.', 'Converter pontuações brutas em espanhol em escores T e ver qual confiabilidade esperar.'), ('Carreiras e interesses em 22 países', '24 famílias de carreiras ligadas aos códigos de Holland, CINE-F, ISCO-08 e O*NET, com salários oficiais de referência onde existem.', 'Criar ferramentas de orientação ou ligar interesses e profissões.'), ('Burnout CBI-19: confiabilidade em 22 estudos', 'Médias, desvios e alfa de Cronbach de 22 estudos com trabalhadores que falam espanhol, com DOI conferido e código em R.', 'Refazer a meta-análise ou somar o seu estudo.')]),
'fr': dict(u='/fr/donnees-ouvertes/', t='Données psychométriques ouvertes en espagnol (CSV) | BIVEC', d='Téléchargez quatre fichiers CSV ouverts avec des normes hispanophones : PHQ-9 et GAD-7, Big Five, métiers et burnout. SHA-256, licence et code Python/R.', c='Données ouvertes', h='Données psychométriques ouvertes en espagnol', p='Quatre fichiers CSV gratuits avec des normes et des études sur des personnes hispanophones. Ils ne contiennent que des totaux de groupe, jamais les réponses d’une personne.',
 b='Télécharger', cs='Copier le SHA-256', ok='Copié', lic='Licence', tam='Taille', est='À quoi cela sert', col='Colonnes', co='Ouvrir les fichiers en Python ou R', cc='Copier le code', ci='Comment citer', av='Ces normes décrivent des échantillons hispanophones. Ne les utilisez pas pour coter des personnes qui ont répondu en français. Les réponses aux tests en français de ce site sont gardées dans une base séparée et ne sont pas encore publiées.',
 x=[('Normes PHQ-9, PHQ-8 et GAD-7 (N = 275 908)', 'Percentiles, moyennes et équivalences PROMIS T pour le Pérou, la Colombie, le Mexique, les Hispaniques des États-Unis et des groupes de référence. Le manuel analyse aussi 64 745 personnes d’Espagne.', 'Comparer un échantillon, enseigner les normes ou refaire les tableaux dans votre code.'), ('Normes Big Five, IPIP-NEO-120 (N = 2 518)', 'Moyennes, écarts-types et fidélité des cinq facteurs dans 15 pays hispanophones, au total et par sexe. C’est un échantillon en ligne de convenance.', 'Convertir des scores bruts en espagnol en scores T et connaître la fidélité attendue.'), ('Métiers et intérêts dans 22 pays', '24 familles de métiers reliées aux codes de Holland, à la CITE-F, à la CITP-08 et à O*NET, avec des salaires officiels de référence quand ils existent.', 'Créer des outils d’orientation ou relier intérêts et métiers.'), ('Burnout CBI-19 : fidélité dans 22 rapports', 'Moyennes, écarts-types et alpha de Cronbach issus de 22 rapports sur des travailleurs hispanophones, avec DOI vérifiés et code R.', 'Refaire la méta-analyse ou ajouter votre étude.')]),
}
A = [('/test-phq-gad-es/archivos/open_norms_es.csv', '55 KB', '13f0334158cc5d30bd26b77aae0fa70c8059a47e1ff9dc0324fc580f78c9b1da', 'CC BY 4.0', 'https://doi.org/10.6084/m9.figshare.35444722', 'df_phq'),
     ('/test-big-five-es/archivos/bf_es_norm_summary.csv', '1.5 KB', '2830ae9379310a657231d60f9ffc44232e5c9e9b33800d0b54a21e4982072fcc', 'CC BY-SA 4.0', 'https://doi.org/10.5281/zenodo.25072172', 'df_bf'),
     ('/test-orientacion-vocacional/archivos/hispanic_career_crosswalk_v1.csv', '284 KB', 'd5150c78ce87e68970ffc9a83c5b43ad2954ff95cda6512a23083219659813ad', 'CC BY 4.0 / O*NET', 'https://doi.org/10.6084/m9.figshare.35481298', 'df_voc'),
     ('/test-burnout-cbi/archivos/BIVEC_CBI19_MetaAnalisis_REGEMA_ES_v1.5.csv', '6 KB', 'ea3e65e8eb6397f3d3d7b9663244ca1ca54d59fabb2c7951e0ab5130b15abaeb', 'CC BY 4.0', 'https://doi.org/10.6084/m9.figshare.35481310', 'df_cbi')]
C = ['scale, stratum_id, weighted, n_stratum, stratum_mean, stratum_sd, raw_score, percentile_midrank, promis_t_prosetta, eap_theta_hisp, eap_se_theta, T_hisp_eap', 'stratum, domain_code, domain_name, total_sample_n, mean, sd, cronbach_alpha, mcdonald_omega, sem, sample_provenance', 'cluster_id, career_family_es, cine_f_2013, cine_f_label, riasec_primary, job_zone_range, onet_soc_anchors, isco08_codes, country_iso, country_name, currency, salary_reference, employability_reference, official_source, license', 'study_id, short, year, country, sector_group, sector_detail, cohort_key, n_total, n_pb, n_wb, n_cb, scale, pb_m, pb_sd, wb_m, wb_sd, cb_m, cb_sd, a_pb, a_wb, a_cb, rel_induction, doi, source_note']
W = 'https://somosbivec.com'
JS = '<script>document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-copia]");if(!b)return;var t=b.dataset.copia==="#"?document.getElementById("codigoPyR").textContent:b.dataset.copia;if(window.BivecCopy)window.BivecCopy(t,b,"✓ "+b.dataset.ok);});</script>'
def cita(l): return f'Imbaquingo Castro, J. A. (2026). Open Spanish psychometric reference datasets (Version 1.1.0) [Data set]. BIVEC Open Lab. {W}{D[l]["u"]}'
def cuerpo(l):
    d = D[l]; o = f'<div class="pr"><p class="pr-mig"><a href="/{l}/">BIVEC Open Lab</a> › {d["c"]}</p><div class="hero-head"><h1>{d["h"]}</h1><p class="lead">{d["p"]}</p></div>\n'
    for (u, tam, sha, lic, doi, _), (ti, q, para), col in zip(A, d['x'], C):
        o += f'<section class="cta-caja"><h2>{ti}</h2><p>{q}</p><p><strong>{d["est"]}:</strong> {para}</p><p class="sha">{u.split("/")[-1]} · {d["tam"]}: {tam if l == "en" else tam.replace(".", ",").replace("KB", "Ko" if l == "fr" else "KB")} · {d["lic"]}: {lic}<br>SHA-256: {sha}<br>{d["col"]}: {col}</p><div class="cta-fila"><a class="btn" href="{u}" download>{d["b"]} CSV</a><button type="button" class="btn btn-soft" data-copia="{sha}" data-ok="{d["ok"]}">{d["cs"]}</button><a class="btn btn-soft" href="{doi}" target="_blank" rel="noopener noreferrer">DOI ↗</a></div></section>\n'
    cod = '# Python\nimport pandas as pd\n' + '\n'.join(f'{a[5]} = pd.read_csv("{W}{a[0]}")' for a in A) + '\n\n# R\n' + '\n'.join(f'{a[5]} &lt;- read.csv("{W}{a[0]}")' for a in A)
    o += f'<section><h2>{d["co"]}</h2><pre tabindex="0"><code id="codigoPyR">{cod}</code></pre><p><button type="button" class="btn btn-soft btn-auto" data-copia="#" data-ok="{d["ok"]}">{d["cc"]}</button></p></section>\n<section><h2>{d["ci"]}</h2><p>{cita(l)}</p></section>\n'
    return o + f'<section class="cta-caja" style="margin-top:1.4rem"><p style="margin:0">{d["av"]}</p></section></div>'
META_DS = [
    dict(id='open-norms-es', ver='1.0.0', pub='2026-12-20', mod='2026-12-25', temp='2015/2026',
         geo='Peru, Mexico, Colombia, Spain, and United States (Hispanic population)',
         tech='Stratified weighted population surveys and psychometric calibration (PHQ-9 LOINC 44249-1, GAD-7 LOINC 69737-5, PHQ-ADS-16; PROsetta Stone PROMIS T crosswalk and IRT-EAP).',
         same=['https://doi.org/10.6084/m9.figshare.35444722', 'https://huggingface.co/datasets/bivec-open-lab/open-norms-es'],
         kw=['PHQ-9', 'PHQ-8', 'GAD-7', 'PHQ-ADS', 'Hispanic norms', 'PROMIS T', 'psychometrics']),
    dict(id='bf-es-norms', ver='1.3.0', pub='2026-12-12', mod='2026-12-18', temp='2014/2026',
         geo='Latin America and Spain (15 Spanish-speaking countries)',
         tech='Spanish adaptation of IPIP-NEO-120 (120 items, 5 OCEAN domains, 30 facets; Cronbach alpha, McDonald omega, SEM, and T-score calibration).',
         same=['https://doi.org/10.5281/zenodo.25072172', 'https://github.com/bivecglobal/test-big-five-es'],
         kw=['Big Five', 'IPIP-NEO-120', 'OCEAN', 'Spanish norms', 'personality', 'psychometrics']),
    dict(id='hispanic-career-crosswalk', ver='1.1.0', pub='2026-12-20', mod='2026-12-21', temp='2019/2026',
         geo='22 Spanish-speaking jurisdictions (Latin America, Spain, US Hispanic)',
         tech='Crosswalk mapping O*NET-SOC 2019 Holland RIASEC profiles to 24 UNESCO ISCED-F 2013 career families, ISCO-08 codes, and official graduate labor statistics.',
         same=['https://doi.org/10.6084/m9.figshare.35481298', 'https://github.com/bivecglobal/bivec-vocacional-riasec-es'],
         kw=['Holland RIASEC', 'O*NET Mini-IP', 'ISCED-F', 'ISCO-08', 'vocational guidance', 'Spanish careers']),
    dict(id='cbi19-regema', ver='1.5.0', pub='2026-12-22', mod='2026-12-23', temp='2013/2026',
         geo='Latin America and Spain (Spanish-speaking worker cohorts)',
         tech='PRISMA 2020 systematic review and REGEMA random-effects reliability generalization meta-analysis (Bonett 2002, REML + Knapp-Hartung) of Spanish CBI-19 studies.',
         same=['https://doi.org/10.6084/m9.figshare.35481310', 'https://somosbivec.com/burnout-laboral/meta-analisis-regema/'],
         kw=['CBI-19', 'Copenhagen Burnout Inventory', 'REGEMA', 'PRISMA 2020', 'meta-analysis', 'reliability']),
]
def ld(l):
    page_url = W + D[l]['u']
    ds = []
    for a, (ti, q, _), col, md in zip(A, D[l]['x'], C, META_DS):
        ds_url = page_url + '#' + md['id']
        ds.append({
            '@type': 'Dataset',
            '@id': ds_url,
            'name': ti,
            'description': f"{q} SHA-256: {a[2]}.",
            'url': ds_url,
            'identifier': a[4],
            'version': md['ver'],
            'datePublished': md['pub'],
            'dateModified': md['mod'],
            'inLanguage': 'es',
            'isAccessibleForFree': True,
            'license': 'https://creativecommons.org/licenses/by-sa/4.0/' if 'SA' in a[3] else 'https://creativecommons.org/licenses/by/4.0/',
            'sameAs': md['same'],
            'keywords': md['kw'],
            'temporalCoverage': md['temp'],
            'spatialCoverage': {'@type': 'Place', 'name': md['geo']},
            'measurementTechnique': md['tech'],
            'variableMeasured': [v.strip() for v in col.split(',')],
            'creator': {'@id': f'{W}/nosotros/#person', '@type': 'Person', 'name': 'Jaime Alexander Imbaquingo Castro', 'sameAs': 'https://orcid.org/0009-0001-3526-946X'},
            'publisher': {'@id': f'{W}/#organization', '@type': 'Organization', 'name': 'BIVEC Open Lab', 'url': f'{W}/'},
            'includedInDataCatalog': {'@id': page_url + '#catalog'},
            'distribution': {'@type': 'DataDownload', 'name': a[0].split('/')[-1], 'encodingFormat': 'text/csv', 'contentSize': a[1], 'contentUrl': W + a[0]},
        })
    cat = {
        '@type': 'DataCatalog',
        '@id': page_url + '#catalog',
        'name': D[l]['h'],
        'description': D[l]['d'],
        'url': page_url,
        'inLanguage': l,
        'publisher': {'@id': f'{W}/#organization', '@type': 'Organization', 'name': 'BIVEC Open Lab', 'url': f'{W}/'},
        'dataset': [{'@id': x['@id']} for x in ds],
    }
    return [cat] + ds

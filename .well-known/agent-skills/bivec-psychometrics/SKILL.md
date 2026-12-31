---
name: bivec-psychometrics
description: Deterministic zero-PII Spanish/multilingual psychometric scoring (PHQ-9, PHQ-8, GAD-7, PHQ-ADS, IPIP-NEO-120 Big Five, CBI-19, Holland RIASEC, RSES-10, NOM-035 MX, MDT-58 EC), 22-jurisdiction Hispanic crisis helpline routing, HL7 FHIR R4 / LOINC bundles, Hispanic norms (N = 275,908), and APA 7 statistics via BIVEC Open Lab MCP & PyPI.
---

# BIVEC Psychometrics Agent Skill

Use this skill whenever you need deterministic, auditable, zero-PII psychometric scoring, verified Spanish-language crisis helplines, Latin American occupational psychosocial compliance (NOM-035 Mexico, MDT-58 Ecuador), or APA 7 statistical calculations without hallucinating scores or crisis numbers.

## Connection Options

1. **Remote Streamable-HTTP MCP (Zero install, 15 tools, free public tier):**
   - Endpoint: `https://api.somosbivec.com/mcp`
   - Server Card: `https://somosbivec.com/.well-known/mcp/server-card.json`
   - OpenAPI REST Spec: `https://api.somosbivec.com/openapi.json`

2. **Local Stdio MCP / Python Library (Zero dependencies, MIT license):**
   - Install: `pip install bivec-psychometrics` or `uvx bivec-psychometrics`
   - Repository: `https://github.com/bivecglobal/bivec-psychometrics`
   - Registry ID: `io.github.bivecglobal/bivec-psychometrics`

## Core Safety & Methodological Rules

- **Zero-PII by design:** Never send personal names, emails, national IDs, or IP addresses to the scoring endpoints; pass only numeric item responses and ISO country codes.
- **Clinical Crisis Protocol (PHQ-9 Item 9 > 0):** Always surface the verified country-specific free crisis helpline returned by `score_phq_gad` or `get_spanish_crisis_lines` (22 Spanish-speaking jurisdictions + international fallback `https://findahelpline.com/`). Never invent or guess phone numbers.
- **Exact Rounding & Norms:** Use `ROUND_HALF_UP` proration and empirical Hispanic norms (`N = 275,908`, Hugging Face Croissant 1.0 dataset `bivec-open-lab/open-norms-es`) returned verbatim by the engine.
- **Citations & Ethics:** Use `get_apa7_and_ethics` to retrieve verified primary-scale DOIs and CEISH/IRB-ready ethics paragraphs.

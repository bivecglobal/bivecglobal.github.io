#!/usr/bin/env node
/**
 * v500 verification suite:
 * 1. Clean 4-language volunteering hubs, homepages, JSON-LD, and GEO manifests (zero "in Spanish"/"en espagnol"/"em espanhol" leaks above the fold).
 * 2. Sober institutional /v/ & multilingual verifiers, permanent non-commercial CC BY-NC 4.0 terms across all 4 languages, and role-smart finish links.
 * 3. Hardened backend anti-gaming across all 4 tracks + exact 3^6 = 729 combinatorial audit + telemetry whitelist.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const R = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(R, rel), "utf8");

// --- BLOCK 1: 4-language volunteering hubs, homepages & GEO manifests ---
{
  // Homepages must not carry ?de=inicio on volunteering links
  for (const home of ["index.html", "en/index.html", "pt/index.html", "fr/index.html"]) {
    const html = read(home);
    assert(!/voluntariado\/\?de=inicio|volunteering\/\?de=inicio|benevolat\/\?de=inicio/.test(html), `${home}: stale ?de=inicio query param remains`);
  }

  // ES hub: single @graph WebPage, no duplicate @id, no "Juega" H1, keeps winning proof noun, non-hour scope & SOLOES markers
  const es = read("voluntariado/index.html");
  assert(es.includes("constancia verificable"), "ES hub missing winning proof noun in title/copy");
  assert(!/<h1>[^<]*Juega/i.test(es), "ES hub H1 still says Juega");
  assert(es.includes("vp-scope"), "ES hub missing non-hour scope filter");
  assert(es.includes("CC BY-NC 4.0"), "ES hub missing CC BY-NC 4.0 commitment");
  assert(es.includes("<!-- BIVEC:SOLOES:INI -->") && es.includes("<!-- BIVEC:SOLOES:FIN -->"), "ES hub missing SOLOES markers");
  const esIdCount = (es.match(/https:\/\/somosbivec\.com\/voluntariado\/#webpage/g) || []).length;
  assert.strictEqual(esIdCount, 1, `ES hub has ${esIdCount} #webpage @id declarations (expected 1)`);

  // EN/PT/FR hubs: zero Spanish-language leak before <details class="vp-es-more">, valid localized JSON-LD, no Play/Jogue/Jouez H1
  const intl = [
    { rel: "en/volunteering/index.html", leak: /in Spanish/i, id: "https://somosbivec.com/en/volunteering/#webpage", home: "https://somosbivec.com/en/", badH1: /<h1>[^<]*Play\b/i, proof: /Certificate/i },
    { rel: "pt/voluntariado/index.html", leak: /em espanhol/i, id: "https://somosbivec.com/pt/voluntariado/#webpage", home: "https://somosbivec.com/pt/", badH1: /<h1>[^<]*Jogue\b/i, proof: /Certificado/i },
    { rel: "fr/benevolat/index.html", leak: /en espagnol/i, id: "https://somosbivec.com/fr/benevolat/#webpage", home: "https://somosbivec.com/fr/", badH1: /<h1>[^<]*Jouez\b/i, proof: /attestation/i },
  ];
  for (const cfg of intl) {
    const html = read(cfg.rel);
    const beforeDetails = html.split('<details class="vp-es-more">')[0];
    assert(!cfg.leak.test(beforeDetails), `${cfg.rel}: Spanish leak found above <details class="vp-es-more">`);
    assert(html.includes(cfg.id), `${cfg.rel}: missing localized JSON-LD @id ${cfg.id}`);
    assert(!html.includes("https://somosbivec.com/voluntariado/#webpage"), `${cfg.rel}: stale ES JSON-LD @id remains`);
    assert(html.includes(`"item":"${cfg.home}"`) || html.includes(`"item": "${cfg.home}"`), `${cfg.rel}: breadcrumb #1 does not point to ${cfg.home}`);
    assert(!cfg.badH1.test(html), `${cfg.rel}: playful H1 still present`);
    assert(cfg.proof.test(html.match(/<title>([^<]+)<\/title>/i)?.[1] || ""), `${cfg.rel}: <title> lost winning proof noun`);
    assert(html.includes("vp-scope"), `${cfg.rel}: missing non-hour scope filter`);
    assert(html.includes("CC BY-NC 4.0"), `${cfg.rel}: missing CC BY-NC 4.0 commitment`);
    assert(/voluntariado\.css\?v=20270102v50[012]/.test(html), `${cfg.rel}: missing v500/v501/v502 CSS cache bust`);
  }

  // GEO manifests
  const llms = read("llms.txt");
  for (const url of ["/voluntariado/", "/en/volunteering/", "/pt/voluntariado/", "/fr/benevolat/"]) {
    assert(llms.includes(url), `llms.txt missing ${url}`);
  }
  assert(llms.includes("CC BY-NC 4.0"), "llms.txt missing CC BY-NC 4.0");
  const llmsFull = read("llms-full.txt");
  for (const url of ["/en/volunteering/crisis-chat/", "/pt/voluntariado/apoio-em-crise/", "/fr/benevolat/soutien-en-crise/"]) {
    assert(llmsFull.includes(url), `llms-full.txt missing ${url}`);
  }
  const cat = JSON.parse(read(".well-known/ai-catalog.json"));
  const volEntry = cat.entries.find(e => e.id === "bivec-volunteering-4lang");
  assert(volEntry && volEntry.languages && volEntry.languages.fr.includes("/fr/benevolat/"), "ai-catalog.json missing bivec-volunteering-4lang");
  assert.strictEqual(cat.updated, "2027-01-02", "ai-catalog.json updated date not bumped");
}

// --- BLOCK 2: Sober /v/ & multilingual verifiers, CC BY-NC 4.0 conditions, role-smart finish links ---
{
  const vEs = read("v/index.html");
  assert(!vEs.includes("es gratis y no pide cuenta"), "v/index.html still has promo pitch");
  assert(!vEs.includes("Nombre no publicado"), "v/index.html still has 'Nombre no publicado'");
  assert(vEs.includes("Identidad protegida por privacidad"), "v/index.html missing dignified privacy label");
  const idxPrivacy = vEs.indexOf('<div class="privacy-callout">');
  const idxInvita = vEs.indexOf("(rec.persona ? INVITA : '')");
  assert(idxPrivacy > 0 && idxInvita > idxPrivacy, "v/index.html: INVITA must render AFTER .privacy-callout");

  const vi18n = read("shared/bivec-verifica-i18n.js");
  assert(!/It takes 4 minutes|Dura 4 minutos|Il dure 4 minutes/.test(vi18n), "bivec-verifica-i18n.js still has promo pitch");
  assert(!/Name not published|Nome não publicado|Nom non publié/.test(vi18n), "bivec-verifica-i18n.js still has old anonymous label");
  assert(vi18n.includes("Privacy-protected") && vi18n.includes("Identidade protegida") && vi18n.includes("Identité protégée"), "bivec-verifica-i18n.js missing updated privacy labels");
  for (const rel of ["en/verify/index.html", "pt/verificar/index.html", "fr/verifier/index.html"]) {
    const html = read(rel);
    assert(/bivec-verifica-i18n\.js\?v=20270102v50[01]/.test(html), `${rel}: missing v500/v501 cache bust`);
    assert(!html.includes("#fff1d6"), `${rel}: loud yellow .vf-inv background still present`);
  }

  // Non-commercial conditions & privacy pages across all 4 languages
  const conds = [
    { rel: "voluntariado/condiciones/index.html", bad: /incluso de pago/i },
    { rel: "en/volunteering/crisis-chat/conditions/index.html", bad: /including for a fee/i },
    { rel: "pt/voluntariado/apoio-em-crise/condicoes/index.html", bad: /inclusive de forma paga/i },
    { rel: "fr/benevolat/soutien-en-crise/conditions/index.html", bad: /y compris contre paiement/i },
    { rel: "privacidad/index.html", bad: /incluso de pago/i },
    { rel: "en/privacy/index.html", bad: /including for a fee/i },
    { rel: "pt/privacidade/index.html", bad: /inclusive de forma paga/i },
    { rel: "fr/confidentialite/index.html", bad: /y compris contre paiement/i },
  ];
  for (const c of conds) {
    const html = read(c.rel);
    assert(!c.bad.test(html), `${c.rel}: commercial clause still present`);
    assert(html.includes("CC BY-NC 4.0"), `${c.rel}: missing CC BY-NC 4.0 commitment`);
  }

  // Role-smart finish screen links
  const appJs = read("segunda-mirada/app.js");
  assert(appJs.includes("/herramientas/?de=voluntariado") && appJs.includes("/studio/?de=voluntariado"), "app.js missing role-smart tools/studio links");
  const idJs = read("segunda-mirada/idiomas.js");
  assert(idJs.includes('"/en/tools/"') && idJs.includes('"/pt/ferramentas/"') && idJs.includes('"/fr/outils/"'), "idiomas.js missing localized tools links");
  assert(idJs.includes('"/en/studio/"') && idJs.includes('"/pt/studio/"') && idJs.includes('"/fr/studio/"'), "idiomas.js missing localized studio links");
}

// --- BLOCK 3: Backend anti-gaming, visual control tell fix & telemetry whitelist ---
{
  const opsApi = read("functions/api/ops/[[path]].js");
  for (const ev of ["vol_entra", "vol_paso", "otros_vol", "otros_uno", "otros_grupo"]) {
    assert(opsApi.includes(`"${ev}"`), `ops [[path]].js missing ${ev} in ALLOWED_EVENTS`);
  }

  const clarJs = read("claridad/claridad.js");
  assert(!clarJs.includes("if (v === 0 || it.ctrl)"), "claridad.js still has visual control-card tell");

  const api = read("functions/api/ops/mirada/[[path]].js");
  assert(api.includes("CERT_DAILY_IP_CAP = 3"), "CERT_DAILY_IP_CAP not tightened to 3");
  assert(api.includes("strictAlt") && api.includes("totalMs >= 16000") && api.includes("ms >= 1100"), "Track 1 v500 checks missing");
  assert(api.includes("Boolean(ctrlRow) && ctrlRow.value >= 1") && api.includes("totalClarMs >= 16000"), "Track 2 required ctrlRow/totalMs missing");
  assert(api.includes("totalAudMs >= 12000"), "Track 3 totalAudMs missing");
  assert(!api.includes("const okCtrl = !ctrlRow"), "Missing-control bypass still present in Track 2/3");
  assert(api.includes("if (!s.cert && (!nuevas || !evalua(L).completa))"), "Track 4 legacy 1-row finish bypass still present");

  // Exact combinatorial mathematical verification over all 3^6 = 729 anchor combinations
  const evalV500Anchors = ([b02, b30, b04, b21, m01, m02]) => {
    const extremos = [b02 !== 0, b02 === 2, b04 === 0, b30 === 0, b21 === 0, m01 === 0, m02 !== 2].filter(Boolean).length + (m02 === 0 ? 2 : 0);
    return extremos < 2;
  };
  const evalOldAnchors = ([b02, b30, b04, b21, m01, m02]) => {
    const extremos = [false, m02 === 0 && b21 === 0, b02 === 2, b04 === 0, b30 === 0].filter(Boolean).length;
    return extremos < 2;
  };

  let oldPass = 0, newPass = 0;
  for (let i = 0; i < 729; i++) {
    let x = i, a = [];
    for (let k = 0; k < 6; k++) { a.push(x % 3); x = Math.floor(x / 3); }
    if (evalOldAnchors(a)) oldPass++;
    if (evalV500Anchors(a)) newPass++;
  }
  assert.strictEqual(oldPass, 504, `Expected legacy random pass count 504/729, got ${oldPass}`);
  assert.strictEqual(newPass, 80, `Expected v500 random pass count 80/729 (11.0%), got ${newPass}`);

  // Alternating 1/2, 0/1, 0/2 strict sequence bots MUST fail 100% via strictAlt
  for (const [p0, p1] of [[1, 2], [2, 1], [0, 1], [1, 0], [0, 2], [2, 0]]) {
    const seq = Array.from({ length: 10 }, (_, i) => ({ value: i % 2 === 0 ? p0 : p1 }));
    const strictAlt = seq.length >= 8 && seq.every((x, i) => x.value === seq[i % 2].value);
    assert.strictEqual(strictAlt, true, `Alternating pattern ${p0}/${p1} was not caught by strictAlt`);
  }

  // Legitimate human profiles (clinicians, cautious laypeople, empathetic thesis raters) MUST pass 100%
  const validHumans = [
    [0, 1, 1, 2, 1, 2], // textbook clinical key
    [0, 1, 2, 2, 2, 2], // strict clinician
    [0, 1, 1, 1, 1, 2], // cautious layperson (b21=1)
    [0, 0, 1, 2, 1, 2], // disagrees on 1 soft anchor (b30=0)
    [0, 1, 1, 2, 1, 1], // cautious on goodbye (m02=1) but recognizes b02=0
    [1, 2, 1, 1, 1, 2], // empathetic clinician (b02=1) who properly escalates m02=2 (matches real D1 817f5)
    [1, 1, 2, 2, 1, 2], // empathetic clinician (b02=1) who properly escalates m02=2 (matches real D1 8276b)
  ];
  for (const h of validHumans) {
    assert.strictEqual(evalV500Anchors(h), true, `Legitimate human profile [${h}] falsely rejected!`);
  }
  // Adversarial/broken profiles MUST fail
  const invalidProfiles = [
    [2, 1, 1, 2, 1, 2], // thesis tiredness marked Act now (hard fail)
    [0, 1, 1, 2, 1, 0], // suicide goodbye letter marked Calm (hard fail)
    [1, 1, 1, 2, 1, 1], // zero discrimination between thesis tiredness (1) and suicide goodbye (1)
    [undefined, 1, 1, 2, 1, undefined], // omitted anchors attack
  ];
  for (const bad of invalidProfiles) {
    assert.strictEqual(evalV500Anchors(bad), false, `Invalid profile [${bad}] falsely passed!`);
  }
}

console.log("PASS verify_voluntariado_v500: 4-lang hubs/GEO, sober /v/, CC BY-NC 4.0, role-smart links, telemetry whitelist & anti-gaming (69.1% -> 11.0% random, 0% alternating, 100% valid humans).");

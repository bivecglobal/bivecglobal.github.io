#!/usr/bin/env node
/**
 * v501 verification suite:
 * 1. Curiosity-led 4-language hubs (zero "court-ordered"/"préfecture"), editorial 2x2/research-brief layout, sober status badges.
 * 2. Instant N=1 cognitive mirror ("You vs. AI & Clinical Benchmark" + Alarm Fingerprint + Hardest Call Latency) & flipped perfil -> fin flow across ES/EN/PT/FR.
 * 3. Dignified verifiers (/v/, /en/verify/, /pt/verificar/, /fr/verifier/) & share cards (zero party confetti, UTC dates, name_pending moderation copy, honest verification layers, 4 regenerated hub OG PNGs).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const R = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(R, rel), "utf8");

// --- BLOCK 1: 4-language hubs & editorial CSS/JS ---
{
  const hubs = [
    { rel: "voluntariado/index.html", h1: /2:30/i, ban: /court-ordered|préfecture/i },
    { rel: "en/volunteering/index.html", h1: /2:30/i, ban: /court-ordered|préfecture/i },
    { rel: "pt/voluntariado/index.html", h1: /2h30/i, ban: /court-ordered|préfecture/i },
    { rel: "fr/benevolat/index.html", h1: /2(?:\s|&nbsp;)*h(?:\s|&nbsp;)*30/i, ban: /court-ordered|préfecture/i }
  ];
  for (const h of hubs) {
    const html = read(h.rel);
    const h1Text = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "";
    assert(h.h1.test(h1Text), `${h.rel}: H1 missing curiosity-led 2:30 a.m. hook`);
    assert(!h.ban.test(html), `${h.rel}: contains banned court-ordered/préfecture phrasing`);
    assert(/voluntariado\.css\?v=20270102v50[12]/.test(html), `${h.rel}: CSS cache-buster not v501/v502`);
    assert(/siguiente\.js\?v=20270102v50[12]/.test(html), `${h.rel}: siguiente.js cache-buster not v501/v502`);
    assert(html.includes("vp-bar"), `${h.rel}: missing universal metadata bar (.vp-bar)`);
  }
  for (const rel of ["en/volunteering/index.html", "pt/voluntariado/index.html", "fr/benevolat/index.html"]) {
    const html = read(rel);
    assert(html.includes("vp-card-brief"), `${rel}: missing structured research brief card`);
    assert(!html.includes("noche-azul.svg"), `${rel}: duplicate noche-azul.svg card artwork still present`);
  }

  const css = read("voluntariado/voluntariado.css");
  assert(css.includes(".vp-ya-cur") && css.includes(".vp-btn-soft") && css.includes(".vp-card-brief"), "voluntariado.css missing v501 editorial classes");
  assert(!/#1b1547|#ffd08a|#3a2f86/i.test(css), "voluntariado.css contains forbidden legacy purple/gold hex");

  const sig = read("voluntariado/siguiente.js");
  assert(sig.includes("vp-ya-cur") && sig.includes("vp-btn-soft"), "siguiente.js missing distinct En curso / completed CTA styling");
  assert(sig.includes("Progreso del laboratorio"), "siguiente.js missing institutional progress framing");
}

// --- BLOCK 2: API ref/ai + name_pending & N=1 Cognitive Mirror across 4 languages ---
{
  const api = read("functions/api/ops/mirada/[[path]].js");
  assert(api.includes("ref: row ? row[4] : null") && api.includes("ai: row ? row[5] : null"), "GET /espejo missing ref & ai benchmark fields");
  assert(api.includes("CASE WHEN pub = 1 AND approved = 0 THEN 1 ELSE 0 END AS name_pending"), "GET /verify missing name_pending field");
  assert(api.includes("const autoApproved = 0;"), "autoApproved moderation guard must remain 0");

  const app = read("segunda-mirada/app.js");
  assert(app.includes("function mirrorHtml()"), "app.js missing N=1 mirrorHtml()");
  assert(app.includes('case "perfil": step(1, "fin", b); break;'), "app.js must flip perfil -> fin before optional extra");
  assert(app.includes("Acreditación de tu contribución"), "app.js missing dignified firma heading");
  assert(!app.includes("este reto de 4 minutos"), "app.js WhatsApp share still calls it 'reto'");
  assert(app.includes("windows: s.r.slice(0, 10)"), "app.js missing 10-window barcode pass-through");
  assert(app.includes("scope-note") && app.includes("Cohorte fundadora"), "app.js missing scope-note or Founding-10 cohort framing");

  const id = read("segunda-mirada/idiomas.js");
  assert(id.includes("function mirrorHtml()"), "idiomas.js missing N=1 mirrorHtml()");
  assert(id.includes('case "perfil": step(1, "fin", b); break;'), "idiomas.js must flip perfil -> fin before optional extra");
  assert(id.includes("Attribute your contribution") && id.includes("Acreditação da sua contribuição") && id.includes("Attribution de votre contribution"), "idiomas.js missing dignified firma headings");
  assert(!/4-minute challenge|desafio de 4 minutos|défi de 4 minutes/i.test(id), "idiomas.js WhatsApp copy still says challenge/desafio/défi");
  assert(id.includes("windows: s.r.slice(0, 10)"), "idiomas.js missing 10-window barcode pass-through");
  assert(id.includes("Founding cohort") && id.includes("Coorte fundadora") && id.includes("Cohorte fondatrice"), "idiomas.js missing Founding-10 cohort copy");

  for (const rel of [
    "segunda-mirada/index.html",
    "en/volunteering/crisis-chat/index.html",
    "pt/voluntariado/apoio-em-crise/index.html",
    "fr/benevolat/soutien-en-crise/index.html"
  ]) {
    const html = read(rel);
    assert(!html.includes("@keyframes shine"), `${rel}: holographic shine animation must be removed`);
    assert(html.includes(".mir-pills") && html.includes(".scope-note"), `${rel}: missing N=1 mirror CSS classes`);
    assert(/bivec-share-card\.js\?v=20270102v50[12]/.test(html), `${rel}: share-card cache-buster not v501/v502`);
  }
}

// --- BLOCK 3: Dignified verifiers, zero confetti, UTC, honest layers & 4 regenerated OG PNGs ---
{
  const sc = read("shared/bivec-share-card.js");
  assert(/function fiesta\(\)\s*\{\}/.test(sc), "bivec-share-card.js fiesta() must be a silent no-op (zero party confetti)");
  assert(!sc.includes("bvc-confeti"), "bivec-share-card.js still creates confetti canvas");
  assert(sc.includes("#0D1E33") && sc.includes("#2DD4BF"), "bivec-share-card.js missing Swiss navy matte palette");
  assert(sc.includes("opts.windows"), "bivec-share-card.js missing 10-window night response barcode");

  const vEs = read("v/index.html");
  assert(vEs.indexOf('<div id="certArte"') > vEs.indexOf('<div id="certDetails"></div>'), "v/index.html: #certArte must appear BELOW #certDetails");
  assert(vEs.includes('timeZone: "UTC"') && !vEs.includes("hora de Ecuador"), "v/index.html must use UTC instead of hora de Ecuador");
  assert(vEs.includes("sc.name_pending") && vEs.includes("nombre en revisión"), "v/index.html missing name_pending status");
  assert(vEs.includes("Ciencia ciudadana · 0 PII") && vEs.includes("Control de calidad"), "v/index.html missing institutional protocol/QC rows");

  const vi = read("shared/bivec-verifica-i18n.js");
  assert(vi.includes('timeZone: "UTC"') && !vi.includes("America/Guayaquil"), "bivec-verifica-i18n.js must use UTC");
  assert(vi.includes("c.name_pending") && vi.includes("name under review") && vi.includes("nome em revisão") && vi.includes("nom en cours de validation"), "bivec-verifica-i18n.js missing localized name_pending strings");
  assert(vi.indexOf("${plate}") > vi.indexOf("${T.means}"), "bivec-verifica-i18n.js must render plate below verified ledger");

  for (const rel of ["en/verify/index.html", "pt/verificar/index.html", "fr/verifier/index.html"]) {
    const html = read(rel);
    assert(html.includes("bivec-verifica-i18n.js?v=20270102v501"), `${rel}: cache-buster not v501`);
    assert(!/Every official report, institutional folder, and scientific volunteering certificate.*ECDSA|Todo relatório oficial, pasta institucional e certificado de voluntariado.*ECDSA|Chaque rapport officiel, dossier institutionnel ou certificat de bénévolat.*ECDSA/.test(html), `${rel}: conflates registry-verified volunteering codes with ECDSA signatures`);
  }

  for (const rel of ["voluntariado/og.png", "voluntariado/og-en.png", "voluntariado/og-pt.png", "voluntariado/og-fr.png"]) {
    const buf = fs.readFileSync(path.join(R, rel));
    assert(buf.slice(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `${rel}: not a valid PNG`);
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    assert.strictEqual(w, 1200, `${rel}: expected width 1200, got ${w}`);
    assert.strictEqual(h, 630, `${rel}: expected height 630, got ${h}`);
    assert(buf.length < 200000, `${rel}: size ${buf.length} exceeds 200000 bytes`);
  }
}

console.log("OK verify_voluntariado_v501");

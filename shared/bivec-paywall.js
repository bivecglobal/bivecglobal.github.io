(function (global) {
  "use strict";

  const API_BASE = "https://api.somosbivec.com";
  const SVG_LOCK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const SVG_CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const SVG_CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  let _cfgCache = null;
  let _cfgPromise = null;
  let _paddleInitializedToken = null;
  let _ctx = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function injectStyles() {
    if (document.getElementById("bpw-styles")) return;
    const st = document.createElement("style");
    st.id = "bpw-styles";
    st.textContent = `
      .bpw-bg{position:fixed;inset:0;background:rgba(15,23,42,.56);backdrop-filter:blur(3px);z-index:10050;display:none;align-items:center;justify-content:center;padding:1rem;font-family:Inter,InterFallback,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;}
      .bpw-bg.open{display:flex;}
      .bpw-bg.bpw-behind{z-index:900;opacity:.25;pointer-events:none;}
      .bpw-card{width:100%;max-width:448px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.24);padding:1.1rem 1.3rem;color:#0F172A;font-family:Inter,InterFallback,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;position:relative;max-height:94vh;overflow-y:auto;overscroll-behavior:contain;}
      .bpw-card button,.bpw-card input,.bpw-card select{font-family:inherit;}
      .bpw-top{display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem;margin-bottom:.5rem;}
      .bpw-badge{display:inline-flex;align-items:center;gap:.35rem;font-size:0.8125rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:#142B47;background:#EEF2F7;padding:.24rem .6rem;border-radius:999px;}
      .bpw-x{background:none;border:none;color:#64748B;cursor:pointer;width:40px;height:40px;margin:-6px -6px 0 0;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;line-height:1;flex-shrink:0;}
      .bpw-x:hover{background:#F1F5F9;color:#0F172A;}
      .bpw-h{font-size:1.0625rem;font-weight:700;line-height:1.28;letter-spacing:-.015em;color:#0F172A;margin:0 0 .25rem;}
      .bpw-tabs{display:grid;grid-template-columns:1fr 1fr;gap:.3rem;background:#EEF3F8;padding:3px;border-radius:12px;margin:0 0 .75rem;}
      .bpw-tabs.tres{grid-template-columns:repeat(3,minmax(0,1fr));}
      .bpw-tab{border:1px solid transparent;background:transparent;color:#475569;border-radius:12px;min-height:38px;padding:.34rem .5rem;font:inherit;font-size:0.8125rem;font-weight:600;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2;transition:all .14s;}
      .bpw-tab small{font-size:0.8125rem;font-weight:500;color:#475569;}
      .bpw-tab.active{background:#fff;color:#142B47;border-color:#CBD5E1;box-shadow:0 1px 2px rgba(15,23,42,.06);}
      .bpw-tab.active small{color:#0F766E;font-weight:600;}
      .bpw-free-note{margin-top:.6rem;padding:.52rem .7rem;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;font-size:0.8125rem;line-height:1.42;color:#475569;text-align:left;}
      .bpw-free-note strong{color:#0F172A;}
      .bpw-price-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:.35rem .5rem;margin:.25rem 0 .65rem;}
      .bpw-price{font-size:1.5rem;font-weight:700;color:#142B47;letter-spacing:-.02em;white-space:nowrap;}
      .bpw-term{font-size:0.8125rem;color:#64748B;font-weight:500;}
      .bpw-target{display:flex;align-items:center;gap:.45rem;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:.45rem .7rem;font-size:0.8125rem;color:#334155;margin-bottom:.7rem;}
      .bpw-target strong{color:#0F172A;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .bpw-list{list-style:none;margin:0 0 .85rem;padding:0;display:flex;flex-direction:column;gap:.42rem;}
      .bpw-list li{display:flex;align-items:flex-start;gap:.5rem;font-size:0.8125rem;line-height:1.38;color:#1E293B;}
      .bpw-list li svg{color:#0F766E;flex-shrink:0;margin-top:2px;}
      .bpw-btn{width:100%;min-height:44px;border-radius:12px;border:1px solid transparent;font:inherit;font-size:0.875rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.45rem;padding:.55rem 1rem;transition:background .15s,border-color .15s,opacity .15s;}
      .bpw-btn-primary{background:#142B47;border-color:#142B47;color:#fff;}
      .bpw-btn-primary:hover{background:#0D1E33;border-color:#0D1E33;}
      .bpw-btn-primary:disabled{opacity:.6;cursor:wait;}
      .bpw-btn-ghost{background:#EEF3F8;color:#142B47;border-color:#D7E2EE;margin-top:.45rem;}
      .bpw-btn-ghost:hover{background:#E2EBF4;border-color:#B8C8DC;}
      @media(max-width:680px){.bpw-btn{min-height:48px;border-radius:12px;font-size:0.9375rem;}}
      .bpw-switch{margin-top:.55rem;text-align:center;font-size:0.8125rem;color:#475569;}
      .bpw-link{background:none;border:none;padding:0;color:#142B47;font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer;}
      .bpw-trust{margin-top:.5rem;text-align:center;font-size:0.8125rem;color:#64748B;line-height:1.38;}
      .bpw-box{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:.8rem;margin-top:.65rem;}
      .bpw-field{margin-bottom:.55rem;}
      .bpw-field label{display:block;font-size:0.8125rem;font-weight:600;color:#334155;margin-bottom:.22rem;}
      .bpw-field input{width:100%;box-sizing:border-box;min-height:42px;border:1px solid #CBD5E1;border-radius:12px;padding:.45rem .7rem;font:inherit;font-size:16px;background:#fff;color:#0F172A;}
      .bpw-err{background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;border-radius:12px;padding:.48rem .68rem;font-size:0.8125rem;margin-bottom:.65rem;}
      .bpw-ok{text-align:center;padding:1.1rem .5rem;}
      .bpw-ok-ic{width:44px;height:44px;border-radius:999px;background:#ECFDF5;color:#0F766E;display:inline-flex;align-items:center;justify-content:center;margin-bottom:.6rem;}
      @media(max-width:600px){
        .bpw-bg{padding:0;align-items:flex-end;}
        .bpw-card{border-radius:16px 16px 0 0;max-width:100%;padding:1.15rem 1.15rem calc(1.25rem + env(safe-area-inset-bottom,0px));}
      }
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let bg = document.getElementById("bivecPaywallModal");
    if (bg) return bg;
    bg = document.createElement("div");
    bg.id = "bivecPaywallModal";
    bg.className = "bpw-bg";
    bg.setAttribute("role", "dialog");
    bg.setAttribute("aria-modal", "true");
    bg.setAttribute("aria-labelledby", "bpwTitle");
    bg.innerHTML = '<div class="bpw-card" id="bivecPaywallCard"></div>';
    bg.addEventListener("click", function (e) {
      if (e.target === bg && !_ctx?.busy) close();
    });
    if (!global._bpwEscBound) {
      global._bpwEscBound = true;
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && _ctx && !_ctx.busy) close();
      });
    }
    document.body.appendChild(bg);
    return bg;
  }

  async function getBillingConfig(force) {
    if (_cfgCache && !force) return _cfgCache;
    if (_cfgPromise && !force) return _cfgPromise;
    _cfgPromise = fetch(`${API_BASE}/api/billing/config`, { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { _cfgCache = d; return d; })
      .catch(() => { _cfgPromise = null; return { ok: false, enabled: false, environment: "production" }; });
    return _cfgPromise;
  }

  function loadPaddleJs() {
    if (global.Paddle) return Promise.resolve(global.Paddle);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      s.async = true;
      s.onload = () => resolve(global.Paddle);
      s.onerror = () => reject(new Error(av().noGate));
      document.head.appendChild(s);
    });
  }

  function getSessionToken() {
    try { return localStorage.getItem("bivec:session") || ""; } catch (e) { return ""; }
  }

  function getActiveAuthToken() {
    if (_ctx?.authToken) return _ctx.authToken;
    return getSessionToken();
  }

  // PRECIOS: el único lugar donde se cambian (USD). Al cambiarlos aquí cambian la ventana de pago y los textos de las
  // páginas que la usan. Lo que se cobra de verdad lo decide el precio creado en Paddle: hay que cambiar los dos.
  // El informe suelto vale 5 en inglés y francés, y 3 en español y portugués.
  const PRECIOS = { informe: /^(en|fr)$/.test(getPwLang()) ? 5 : 3, grupo: 29, anual: 149 };
  const _BASE = { grupo: 29, anual: 149 };
  function ponPrecios(raiz) {
    if (!raiz || (PRECIOS.grupo === _BASE.grupo && PRECIOS.anual === _BASE.anual)) return;
    const w = document.createTreeWalker(raiz, 4); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue; if (t.indexOf("$") < 0 && t.indexOf("29") < 0) continue; const r = t.replace(/\$(149|29)(?!\d|[.,]\d)/g, (_, x) => "$" + (x === "29" ? PRECIOS.grupo : PRECIOS.anual)); if (r !== t) n.nodeValue = r; }
  }
  global.BivecPrecios = PRECIOS;

  // Los planes en inglés y francés. Los paquetes del Studio ya traían sus textos en planSpec.
  const PLAN_X = {
    en: {
      report_pass: g => ({ badge: "One report · One-time payment", title: g ? "Download this group report with your branding" : "Download this report with your branding", price: `$${PRECIOS.informe} USD`, term: "one-time payment · this report only", cta: `Unlock this report ($${PRECIOS.informe} USD)`, bullets: ["Editable Word (.docx) and PDF, without BIVEC branding", "With your logo, your signature and the text you edited", "The PDF with BIVEC branding and the CSV stay free"] }),
      study_pass: () => ({ badge: "One-Time Pass · One-time payment", title: "One-Time Pass (one study)", price: "$29 USD", term: "one-time payment · no subscription", cta: "Activate One-Time Pass ($29 USD)", bullets: ["Editable Word (.docx) reports with your logo and no BIVEC branding", "600 DPI Publication Kit (TIFF, Word, R and Python scripts) in BIVEC Studio", "14-day refund guarantee"], switchLabel: "Working on several studies this year? See BIVEC Pro ($149 USD/year)", switchTo: "pro_annual" }),
      pro_annual: () => ({ badge: "BIVEC Pro · Annual plan", title: "BIVEC Pro (all your studies and reports)", price: "$149 USD", term: "/ year · one annual payment", cta: "Activate BIVEC Pro ($149 USD/year)", bullets: ["Unlimited Word (.docx) and PDF reports with your logo", "Unlimited 600 DPI Publication Kits in BIVEC Studio", "Cancel whenever you like · 14-day refund guarantee"], switchLabel: "Only one study? See the One-Time Pass ($29 USD)", switchTo: "study_pass" })
    },
    fr: {
      report_pass: g => ({ badge: "Un rapport · Paiement unique", title: g ? "Télécharger ce rapport de groupe à votre image" : "Télécharger ce rapport à votre image", price: `$${PRECIOS.informe} USD`, term: "paiement unique · ce rapport uniquement", cta: `Débloquer ce rapport ($${PRECIOS.informe} USD)`, bullets: ["Word (.docx) modifiable et PDF, sans la marque BIVEC", "Avec votre logo, votre signature et vos textes modifiés", "Le PDF avec la marque BIVEC et le CSV restent gratuits"] }),
      study_pass: () => ({ badge: "Pass Unique · Paiement unique", title: "Pass Unique (une étude)", price: "$29 USD", term: "paiement unique · sans abonnement", cta: "Activer le Pass Unique ($29 USD)", bullets: ["Rapports Word (.docx) modifiables avec votre logo, sans la marque BIVEC", "Pack Publication 600 DPI (TIFF, Word, scripts R et Python) dans BIVEC Studio", "Remboursement garanti pendant 14 jours"], switchLabel: "Plusieurs études dans l’année ? Voir BIVEC Pro ($149 USD/an)", switchTo: "pro_annual" }),
      pro_annual: () => ({ badge: "BIVEC Pro · Formule annuelle", title: "BIVEC Pro (toutes vos études et tous vos rapports)", price: "$149 USD", term: "/ an · un paiement annuel", cta: "Activer BIVEC Pro ($149 USD/an)", bullets: ["Rapports Word (.docx) et PDF illimités avec votre logo", "Packs Publication 600 DPI illimités dans BIVEC Studio", "Résiliation à tout moment · remboursement garanti pendant 14 jours"], switchLabel: "Une seule étude ? Voir le Pass Unique ($29 USD)", switchTo: "study_pass" })
    },
    pt: {
      report_pass: g => ({ badge: "Um relatório · Pagamento único", title: g ? "Baixar este relatório grupal com sua marca" : "Baixar este relatório com sua marca", price: `$${PRECIOS.informe} USD`, term: "pagamento único · apenas este relatório", cta: `Desbloquear este relatório ($${PRECIOS.informe} USD)`, bullets: ["Word (.docx) editável e PDF sem marca BIVEC", "Com seu logo, CRP, assinatura e textos editados", "O PDF com marca BIVEC e o CSV continuam gratuitos"] }),
      study_pass: () => ({ badge: "Passe Único · Pagamento único", title: "Passe Único (1 estudo / relatório)", price: "$29 USD", term: "pagamento único · sem assinatura · 100% local (LGPD)", cta: "Ativar Passe Único ($29 USD)", bullets: ["Relatórios Word (.docx) editáveis com sua marca/CRP e sem marca d'água BIVEC", "Pacote Editorial 600 DPI (TIFF, Word, scripts R/Python) no BIVEC Studio", "100% processado no navegador (0 bytes enviados · garantia de 14 dias)"], switchLabel: "Avalia o ano todo ou orienta alunos? Ver BIVEC Pro ($149 USD/ano)", switchTo: "pro_annual" }),
      pro_annual: () => ({ badge: "BIVEC Pro · Plano anual", title: "BIVEC Pro (todos os seus estudos e relatórios)", price: "$149 USD", term: "/ ano · pagamento anual", cta: "Ativar BIVEC Pro ($149 USD/ano)", bullets: ["Relatórios Word (.docx) e PDF ilimitados com sua marca e CRP", "Pacotes Editoriais 600 DPI ilimitados no BIVEC Studio", "Cancele quando quiser · garantia de reembolso de 14 dias"], switchLabel: "Apenas 1 estudo? Ver o Passe Único ($29 USD)", switchTo: "study_pass" })
    }
  };
  const REQ_X = {
    es: null,
    en: ["Request registered", "Tracking code:", "We received your request for", "We will reply from lab@somosbivec.com within 24 business hours with the payment and activation steps.", "Write now", "This report"],
    fr: ["Demande enregistrée", "Code de suivi :", "Nous avons reçu votre demande pour", "Nous vous répondrons depuis lab@somosbivec.com sous 24 h ouvrées avec les étapes de paiement et d’activation.", "Écrire maintenant", "Ce rapport"],
    pt: ["Pedido registrado", "Código de acompanhamento:", "Recebemos seu pedido para", "Responderemos de lab@somosbivec.com em até 24 h úteis com as instruções de pagamento e ativação.", "Escrever agora", "Este relatório"]
  };

  // Avisos cortos de la ventana y textos propios del pago por un solo informe, por idioma.
  const AV_X = {
    es: { prep: "Preparando pago...", envia: "Enviando...", correo: "Ingresa un correo válido para enviarte el enlace.", nombre: "Escribe tu nombre o el de tu centro.", nom2: "Ingresa tu nombre o institución (mínimo 2 caracteres).", clave: "Ingresa un correo válido y contraseña de al menos 8 caracteres.", noPago: "No se pudo iniciar el pago.", noEnvio: "No se pudo enviar la solicitud.", reg: "Crea tu cuenta para guardar este informe", log: "Inicia sesión para guardar este informe", desc: p => `Pago único de $${p} USD por este informe. Sin suscripción.`, noAcctTrust: "Sin crear cuenta · Pago seguro vía Creem (tarjeta, Google/Apple Pay) · Reembolso 14 días", creaCta: "Creando cuenta...", verif: "Verificando...", yaCta: "Ese correo ya tiene cuenta. Ingresa tu contraseña y pulsa «Entrar y continuar al pago →».", badCred: "Correo o contraseña incorrectos. Verifica tus datos o cambia a «Soy nuevo» para crear cuenta.", noAuth: "No se pudo autenticar.", noGoogle: "No se pudo continuar con Google.", noGate: "No se pudo conectar con la pasarela de pago.", noAbrir: "No se pudo abrir el pago.", errEnv: "Error al enviar.", noPdf: "No se pudo generar el PDF. Reintenta o escríbenos a lab@somosbivec.com.", muestra5: "Probar muestra de 5 PDFs gratis" },
    en: { prep: "Preparing payment...", envia: "Sending...", correo: "Enter a valid email so we can send you the link.", nombre: "Enter your name or your practice's name.", nom2: "Enter your name or institution (at least 2 characters).", clave: "Enter a valid email and a password of at least 8 characters.", noPago: "The payment could not be started.", noEnvio: "The request could not be sent.", reg: "Create your account to keep this report", log: "Sign in to keep this report", desc: p => `One-time payment of $${p} USD for this report. No subscription.`, noAcctTrust: "No account needed · Secure USD checkout via Creem (card, Google/Apple Pay) · 14-day refund guarantee", creaCta: "Creating account...", verif: "Checking...", yaCta: "That email already has an account. Enter your password and click Sign in & continue to payment.", badCred: "Incorrect email or password. Check your details or switch to New here to create an account.", noAuth: "Could not sign in.", noGoogle: "Could not continue with Google.", noGate: "Could not reach the payment gateway.", noAbrir: "Could not open checkout.", errEnv: "Could not send request.", noPdf: "Could not create the PDF. Please try again or write to lab@somosbivec.com.", muestra5: "Try free 5-PDF sample" },
    pt: { prep: "Preparando pagamento...", envia: "Enviando...", correo: "Digite um e-mail válido para receber o link.", nombre: "Digite seu nome ou o da sua clínica.", nom2: "Digite seu nome ou instituição (mínimo 2 caracteres).", clave: "Digite um e-mail válido e uma senha de pelo menos 8 caracteres.", noPago: "Não foi possível iniciar o pagamento.", noEnvio: "Não foi possível enviar o pedido.", reg: "Crie sua conta para guardar este relatório", log: "Entre para guardar este relatório", desc: p => `Pagamento único de $${p} USD por este relatório. Sem assinatura.`, noAcctTrust: "Sem criar conta · Pagamento seguro via Creem (cartão, Google/Apple Pay) · Reembolso 14 dias", creaCta: "Criando conta...", verif: "Verificando...", yaCta: "Esse e-mail já tem conta. Digite sua senha e clique em Entrar e ir para o pagamento.", badCred: "E-mail ou senha incorretos. Verifique seus dados ou mude para Sou novo para criar conta.", noAuth: "Não foi possível entrar.", noGoogle: "Não foi possível continuar com o Google.", noGate: "Não foi possível conectar ao gateway de pagamento.", noAbrir: "Não foi possível abrir o pagamento.", errEnv: "Erro ao enviar.", noPdf: "Não foi possível gerar o PDF. Tente novamente ou escreva para lab@somosbivec.com.", muestra5: "Testar amostra grátis de 5 PDFs" },
    fr: { prep: "Préparation du paiement...", envia: "Envoi...", correo: "Saisissez une adresse e-mail valide pour recevoir le lien.", nombre: "Saisissez votre nom ou celui de votre cabinet.", nom2: "Saisissez votre nom ou établissement (2 caractères minimum).", clave: "Saisissez une adresse e-mail valide et un mot de passe d’au moins 8 caractères.", noPago: "Le paiement n’a pas pu démarrer.", noEnvio: "La demande n’a pas pu être envoyée.", reg: "Créez votre compte pour garder ce rapport", log: "Connectez-vous pour garder ce rapport", desc: p => `Paiement unique de $${p} USD pour ce rapport. Sans abonnement.`, noAcctTrust: "Sans créer de compte · Paiement sécurisé via Creem (carte, Google/Apple Pay) · Remboursement 14 jours", creaCta: "Création du compte...", verif: "Vérification...", yaCta: "Cette adresse possède déjà un compte. Saisissez votre mot de passe puis cliquez sur Se connecter et passer au paiement.", badCred: "Adresse e-mail ou mot de passe incorrect. Vérifiez vos informations ou choisissez Nouveau compte.", noAuth: "Connexion impossible.", noGoogle: "Impossible de continuer avec Google.", noGate: "Impossible de joindre la passerelle de paiement.", noAbrir: "Impossible d’ouvrir le paiement.", errEnv: "Erreur lors de l’envoi.", noPdf: "Impossible de générer le PDF. Réessayez ou écrivez à lab@somosbivec.com.", muestra5: "Essayer un échantillon gratuit de 5 PDF" }
  };
  const av = () => AV_X[getPwLang()] || AV_X.es;
  /** Cuenta cada paso de la compra, sin datos personales. */
  const mide = paso => { try { global.BivecOps.trackOnce("pago_" + paso + "_" + _ctx.activePlan); } catch (e) {} };

  function planSpec(planKey) {
    const X = PLAN_X[getPwLang()];
    if (X && X[planKey] && (_ctx || {}).trigger !== "studio_manuscript_pass" && (_ctx || {}).trigger !== "informe_pt" && (_ctx || {}).trigger !== "brasil_nr1_b2b" && (_ctx || {}).trigger !== "meta_pub_kit" && (_ctx || {}).trigger !== "biblio_pub_kit" && (_ctx || {}).trigger !== "sociogram_dossier_kit") return X[planKey](Boolean((_ctx || {}).esGrupo));
    if (planKey === "report_pass") {
      const g = Boolean((_ctx || {}).esGrupo);
      if (getPwLang() === "pt") {
        return {
          badge: "Um relatório · Pagamento único",
          title: g ? "Baixar este relatório grupal com sua marca" : "Baixar este relatório com sua marca",
          price: `$${PRECIOS.informe} USD`, term: "pagamento único · apenas este relatório",
          cta: `Desbloquear este relatório ($${PRECIOS.informe} USD)`,
          bullets: ["Word (.docx) editável e PDF sem marca BIVEC", "Com seu logo, CRP, assinatura e textos editados", "O PDF com marca BIVEC e o CSV continuam gratuitos"]
        };
      }
      return {
        badge: "Un informe · Pago único",
        title: g ? "Descargar este informe grupal con tu marca" : "Descargar este informe con tu marca",
        price: `$${PRECIOS.informe} USD`, term: "pago único · solo este informe",
        cta: `Desbloquear este informe ($${PRECIOS.informe} USD)`,
        bullets: ["Word (.docx) editable y PDF, sin marca BIVEC", "Con tu logo, tu firma y los textos que ya escribiste", "El PDF con marca BIVEC y el Excel siguen siendo gratis"]
      };
    }
    const c = _ctx || {};
    const totalN = Number(c.totalN || 0);
    if (planKey === "study_pass") {
      if (c.trigger === "study_zip") {
        return {
          badge: "Pase de Estudio · Pago único",
          title: totalN > 0 ? `Descargar los ${totalN} PDFs juntos (.zip)` : "Descargar todos los PDFs juntos (.zip)",
          price: "$29 USD",
          term: "pago único · sin suscripción · 1 grupo",
          cta: totalN > 0 ? `Descargar los ${totalN} PDFs ($29 USD)` : "Activar Pase de Estudio ($29 USD)",
          bullets: [
            totalN > 0 ? `Descarga todos los ${totalN} PDFs individuales de este grupo en 1 solo .zip` : "Descarga todos los PDFs individuales de este grupo en 1 solo .zip (1 clic)",
            "Amplía este grupo hasta 500 personas (conserva tus respuestas)",
            "Tu propio logo en los PDFs de este grupo (sin marca BIVEC)"
          ],
          switchLabel: "¿Evalúas todo el año? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "battery_chain") {
        return {
          badge: "Pase de Estudio · Pago único",
          title: "Unir 2 tests seguidos en 1 grupo",
          price: "$29 USD",
          term: "pago único · sin suscripción · 1 grupo",
          cta: "Activar Pase de Estudio ($29 USD)",
          bullets: [
            "Envías 1 solo enlace al grupo · Cada persona responde ambos tests seguidos",
            "Amplía ese grupo hasta 500 personas + .zip (1 PDF unido por persona o 2 carpetas + CSV)",
            "Tu propio logo en los PDFs de ese grupo (sin marca BIVEC)"
          ],
          switchLabel: "¿Aplicas varios al año? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "pre_create_cap") {
        return {
          badge: "Pase de Estudio · Pago único",
          title: "Ampliar tu grupo hasta 500 personas",
          price: "$29 USD",
          term: "pago único · sin suscripción · hasta 500",
          cta: "Activar cupo de 500 ($29 USD)",
          bullets: [
            "1 grupo de hasta 500 personas (supera el piloto comercial de 25 o la beca académica de 200)",
            "Descarga todos los PDFs individuales de ese grupo en 1 solo .zip (1 clic)",
            "Tu propio logo en los PDFs de ese grupo (sin marca BIVEC)"
          ],
          switchLabel: "¿Necesitas hasta 2.000 por grupo? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "b2b_burnout_docx") {
        return {
          badge: "Pase de Estudio / Pulso B2B · Pago único",
          title: "Descargar Informe Ejecutivo B2B de Burnout (.docx)",
          price: "$29 USD",
          term: "pago único · sin suscripción · 1 pulso organizacional",
          cta: "Desbloquear Informe Ejecutivo ($29 USD)",
          bullets: [
            "Informe directivo Word (.docx) editable con Mapa de Calor por áreas (mín. 10 personas), prioridades y plan de acción 30-60-90 (ISO 45003)",
            "Comparación antes y después (T1 → T2) anónima con cambio real comprobado + guía legal por país",
            "Amplía tu grupo hasta 500 personas + logo propio sin marca BIVEC"
          ],
          switchLabel: "¿Aplicas pulsos en varios clientes o todo el año? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "voc_school_zip") {
        return {
          badge: "Pase de Estudio Escolar · Pago único",
          title: totalN > 30 ? `Descargar ZIP completo (${totalN} informes Word + Excel)` : "Exportación masiva y marca blanca Vocacional",
          price: "$29 USD",
          term: "pago único · sin suscripción · hasta 500 alumnos",
          cta: "Desbloquear ZIP y Marca Blanca ($29 USD)",
          bullets: [
            "Descarga en 1 clic todos los informes individuales Word (.docx) con gráficos + Informe Ejecutivo + Excel",
            "Activa modo comercial / consultorio con tu propio membrete y logo sin marca BIVEC",
            "Hasta 30 alumnos en Modo Aula académico siempre gratis; Pase amplía hasta 500"
          ],
          switchLabel: "¿Evalúas varios colegios o cursos al año? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "nom035_b2b") {
        return {
          badge: "Suite NOM-035 México · Pago único",
          title: "Carpeta Técnica de Apoyo NOM-035-STPS-2018 (Numeral 7.7)",
          price: "$29 USD (~$580 MXN aprox.)",
          term: "pago único · sin suscripción · hasta 500 trabajadores",
          cta: "Desbloquear Carpeta NOM-035 ($29 USD)",
          bullets: [
            "Carpeta Completa (.zip): Informe Maestro Numeral 7.7 en Word (.docx) con Índice, 25 Dimensiones, Mapa de Calor Área × Dominio y Gantt 12 meses",
            "Excel operativo (.xlsx) con matriz SPSS blindada (n ≥ 5) + Resumen Ejecutivo Gerencial PDF A4 + Acta de Difusión Numeral 7.8",
            "Constancia verificable de aplicación anónima con QR (/v/) y logotipo propio sin marca BIVEC",
            "Recibo internacional (USD) emitido por la pasarela con espacio para tu RFC y Razón Social (verifica tratamiento contable con tu asesor fiscal)"
          ],
          switchLabel: "¿Evalúas varias empresas o centros al año? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "mdt58_b2b") {
        return {
          badge: "Suite Ecuador SUT · Pago único",
          title: "Carpeta Técnica de Apoyo SUT (MDT-58 + Plan Anual)",
          price: "$29 USD",
          term: "pago único · USD directo · sin suscripción · hasta 500 trabajadores",
          cta: "Desbloquear Carpeta SUT ($29 USD)",
          bullets: [
            "Carpeta SUT Completa (.zip): 1 Documento Maestro Word (.docx) con Informe Técnico + Programa 3 Niveles + 1 solo bloque de 5 firmas",
            "Mapa de Calor Área × Dimensión (IPER D.E. 255), alertas PEDVAL (MDT-2025-102/186), perfil sociodemográfico y cronograma mensual Mes 1–12",
            "Excel operativo SUT (.xlsx) listo para copiar indicadores de Ejecución/Cobertura en sut.trabajo.gob.ec + PDF Gerencial A4 + Constancia /v/",
            "Actualizado a D.E. 255, MDT-2024-196, MDT-2025-102/186, Sentencia CC 99-22-IN/26, SISAT 00004-2026 y LOPDP (Res. SPDP 2026)"
          ],
          switchLabel: "¿Eres Técnico SST o Médico Ocupacional con varios clientes? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "peru_sunafil_b2b") {
        return {
          badge: "Suite Perú SUNAFIL · Pago único",
          title: "Carpeta Técnica de Apoyo SUNAFIL (Ley 29783)",
          price: "$29 USD",
          term: "pago único · sin suscripción · 100 % local (0 PII)",
          cta: "Desbloquear Carpeta SUNAFIL ($29 USD)",
          bullets: [
            "Documento Maestro editable Word (.docx): Informe Técnico CENSOPAS-COPSOQ + Matriz IPERC (R.M. 050-2013-TR) + Plan Anual de Prevención 12 meses",
            "Acta de Aprobación del Comité SST (CSST ≥ 20 trabajadores) o Supervisor SST (< 20) lista para firmas conforme a Ley 29783 y D.S. 005-2012-TR",
            "Excel operativo (.xlsx) con Matriz IPERC formulada, cronograma Gantt 12 meses e indicadores de cumplimiento SST + Resumen Gerencial",
            "Procesamiento 100 % en tu navegador (compatible Ley 29733) y Proforma PDF con RUC lista para tesorería"
          ],
          switchLabel: "¿Atiendes varias empresas en Perú como consultor SST? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "colombia_pve_b2b") {
        return {
          badge: "Suite Colombia Res. 2764 · Pago único",
          title: "Carpeta Técnica PVE Psicosocial (Res. 2764 / 2646)",
          price: "$29 USD",
          term: "pago único · sin suscripción · apoyo a Psicólogo Esp. SST",
          cta: "Desbloquear Carpeta PVE Colombia ($29 USD)",
          bullets: [
            "Documento Maestro PVE editable en Word (.docx) estructurado por ciclo PHVA con diagnóstico agregado (Forma A/B + Extralaboral), periodicidad legal y metas",
            "Plan de Intervención 12 meses por niveles de riesgo (Alto / Muy Alto vs. Medio / Bajo), indicadores de cobertura/eficacia y Acta de socialización COPASST",
            "Excel operativo (.xlsx) con matriz de seguimiento PVE, cronograma mensual e indicadores para auditoría SG-SST (Decreto 1072 / Res. 0312)",
            "Arquitectura 100 % local (0 PII · respeto total a reserva legal de Psicólogo con Licencia SST y Ley 1581 de 2012)"
          ],
          switchLabel: "¿Gestionas el PVE de varias empresas en Colombia? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "chile_cealsm_b2b") {
        return {
          badge: "Suite Chile CEAL-SM · Pago único",
          title: "Carpeta Comité de Aplicación CEAL-SM (SUSESO)",
          price: "$29 USD",
          term: "pago único · sin suscripción · post-evaluación Mutualidad",
          cta: "Desbloquear Carpeta CEAL-SM ($29 USD)",
          bullets: [
            "Informe Técnico Word (.docx) de las 12 dimensiones CEAL-SM con clasificación de riesgo (Bajo / Medio / Alto) y plazos legales SUSESO",
            "Matriz de Medidas de Intervención (causa raíz, acción preventiva, responsable, verificador) + Carta Gantt 12 meses editable",
            "Acta de Constitución, Discusión y Seguimiento del Comité de Aplicación (CdA) lista para firmas y fiscalización DT / SEREMI / Mutualidad",
            "Excel operativo (.xlsx) con Carta Gantt e indicadores de cumplimiento · 100 % en navegador (0 PII, sin reemplazar plataforma SUSESO)"
          ],
          switchLabel: "¿Asesoras varios centros de trabajo en Chile? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "espana_fpsico_b2b") {
        return {
          badge: "Suite España F-PSICO 4.1 · Pago único",
          title: "Carpeta Informe Técnico PRL F-PSICO 4.1 (INSST)",
          price: "$29 USD (~27 € aprox.)",
          term: "pago único · sin suscripción · LPRL / CT ITSS 104/2021",
          cta: "Desbloquear Carpeta PRL España ($29 USD)",
          bullets: [
            "Informe Técnico de Evaluación Psicosocial en Word (.docx) de los 9 factores F-PSICO 4.1 (INSST) alineado a Ley 31/1995 (LPRL) y CT ITSS 104/2021",
            "Planificación de la Actividad Preventiva (PAP) 12 meses con prioridad, plazo, responsable, presupuesto estimado y seguimiento de eficacia",
            "Acta de Consulta y Participación del Comité de Seguridad y Salud (CSS) / Delegados de Prevención lista para firma",
            "Excel operativo (.xlsx) de medidas preventivas e indicadores · 100 % local en navegador (0 PII · RGPD / LOPDGDD)"
          ],
          switchLabel: "¿Llevas PRL en varias empresas o SPA en España? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "brasil_nr1_b2b") {
        return {
          badge: "NR-1 Brasil · Pacote Técnico",
          title: "Dossiê GRO/PGR Psicossocial (.zip)",
          price: "$29 USD",
          term: "pagamento único · sem assinatura por funcionário · 100% local (LGPD)",
          cta: "Desbloquear Pacote NR-1 ($29 USD)",
          bullets: [
            "3 documentos Word (.docx) editáveis exigidos pelo Manual GRO/PGR do MTE: Critérios de Avaliação (1.5.4.4.2.2), Inventário de Riscos com 9 alíneas a–i (1.5.7.3.2) e Plano de Ação 5W2H (1.5.5.2)",
            "Planilha Excel (.xlsx) do Plano de Ação 5W2H com prazos, responsáveis, indicadores e controle por setor com k-anonimato (k >= 5)",
            "2 gráficos técnicos em alta resolução (600 DPI PNG) — Perfil HSE-IT vs. Benchmark 136 organizações + Matriz PGR 5×5 + Sentinela Q21 (assédio)",
            "Snapshot JSON com selo SHA-256 para guarda histórica de 20 anos (item 1.5.7.3.3.1) + scripts R e Python reprodutíveis · 0 bytes enviados"
          ],
          switchLabel: "Atende vários CNPJs ou consultoria SST? Ver BIVEC Pro ($149 USD/ano)",
          switchTo: "pro_annual"
        };
      }
      if (c.trigger === "meta_pub_kit" || c.trigger === "biblio_pub_kit") {
        const lang = getPwLang();
        const isMeta = c.trigger === "meta_pub_kit";
        const specs = {
          en: {
            badge: isMeta ? "Meta-Analysis · One-Time Kit" : "Bibliometrics · One-Time Kit",
            title: isMeta ? "Meta-Analysis Publication Kit (.zip)" : "Bibliometric Publication Kit (.zip)",
            price: "$29 USD",
            term: "one-time payment · no subscription · 100% browser-local",
            cta: "Unlock Publication Kit ($29 USD)",
            bullets: isMeta
              ? ["Editable APA 7 Word (.docx) with 600 DPI Forest, Funnel & Bubble plots, Table 1 & Methods/Results text", "Watermark-free 600 DPI PNGs + editable SVG vectors ready for journal submission", "Multi-sheet Excel (.xlsx) + reproducible R (metafor) & Python scripts", "Offline SHA-256 local-processing certificate (0 bytes uploaded)"]
              : ["Editable APA 7 Word (.docx) with 600 DPI Network Map, Callon Thematic Map & Bradford/Authors tables", "Watermark-free 600 DPI PNGs + SVG + native VOSviewer (.json) & Gephi (.gexf)", "5-sheet Excel (.xlsx) + reproducible R (bibliometrix) script", "Offline SHA-256 local-processing certificate (0 bytes uploaded)"],
            switchLabel: "Publishing multiple papers or running a lab? See BIVEC Pro ($149 USD/year)",
            switchTo: "pro_annual"
          },
          pt: {
            badge: isMeta ? "Metanálise · Pacote Único" : "Bibliometria · Pacote Único",
            title: isMeta ? "Pacote Editorial Metanálise (.zip)" : "Pacote Editorial Bibliometria (.zip)",
            price: "$29 USD",
            term: "pagamento único · sem assinatura · 100% local (LGPD)",
            cta: "Desbloquear Pacote Editorial ($29 USD)",
            bullets: isMeta
              ? ["Word (.docx) editável com Forest, Funnel e Bubble Plot 600 DPI, Tabela 1 e texto de Métodos/Resultados", "Figuras 600 DPI (.png) sem marca + SVG vetorial para revista Qualis/SciELO ou TCC", "Excel (.xlsx) multi-abas + scripts R (metafor) e Python reproduzíveis", "Certificado offline SHA-256 (0 bytes enviados · LGPD / CEP)"]
              : ["Word (.docx) editável com Mapa de Rede 600 DPI, Mapa Temático Callon e tabelas Bradford/Autores", "Figuras 600 DPI (.png) sem marca + SVG + VOSviewer (.json) e Gephi (.gexf)", "Excel (.xlsx) de 5 abas + script R (bibliometrix)", "Certificado offline SHA-256 (0 bytes enviados · LGPD / CAPES)"],
            switchLabel: "Publica vários artigos ou lidera grupo de pesquisa? Ver BIVEC Pro ($149 USD/ano)",
            switchTo: "pro_annual"
          },
          fr: {
            badge: isMeta ? "Méta-Analyse · Pack Unique" : "Bibliométrie · Pack Unique",
            title: isMeta ? "Pack Publication Méta-Analyse (.zip)" : "Pack Publication Bibliométrie (.zip)",
            price: "29\u00a0$ USD",
            term: "paiement unique · sans abonnement · 100 % local (RGPD)",
            cta: "Débloquer le Pack Publication (29\u00a0$ USD)",
            bullets: isMeta
              ? ["Word (.docx) éditable APA 7 avec Forest, Funnel et Bubble Plot 600 DPI, Tableau 1 et texte Méthodes/Résultats", "Figures 600 DPI (.png) sans filigrane + SVG vectoriels pour revue ou thèse", "Classeur Excel (.xlsx) multi-onglets + scripts R (metafor) et Python exacts", "Certificat local SHA-256 (0 octet téléversé · conforme RGPD / CNIL)"]
              : ["Word (.docx) éditable APA 7 avec Carte Réseau 600 DPI, Diagramme Callon et tableaux Bradford/Auteurs", "Figures 600 DPI (.png) sans filigrane + SVG + VOSviewer (.json) et Gephi (.gexf)", "Classeur Excel (.xlsx) 5 onglets + script R (bibliometrix)", "Certificat local SHA-256 (0 octet téléversé · conforme RGPD / CNIL)"],
            switchLabel: "Plusieurs articles ou laboratoire ? Voir BIVEC Pro (149\u00a0$ USD/an)",
            switchTo: "pro_annual"
          },
          es: {
            badge: isMeta ? "Metaanálisis · Pago único" : "Bibliometría · Pago único",
            title: isMeta ? "Paquete Editorial Metaanálisis (.zip)" : "Paquete Editorial Bibliometría (.zip)",
            price: "$29 USD",
            term: "pago único · sin suscripción · 100 % local en tu navegador",
            cta: "Desbloquear Paquete Editorial ($29 USD)",
            bullets: isMeta
              ? ["Word (.docx) editable APA 7 con Forest, Funnel y Bubble Plot 600 DPI, Tabla 1 y texto de Métodos/Resultados", "Figuras 600 DPI (.png) sin marcas de agua + SVG vectoriales para revista o tesis", "Excel (.xlsx) multi-hoja + scripts R (metafor) y Python reproducibles", "Certificado local SHA-256 (0 bytes enviados)"]
              : ["Word (.docx) editable APA 7 con Mapa de Red 600 DPI, Mapa Temático Callon y tablas Bradford/Autores", "Figuras 600 DPI (.png) sin marcas de agua + SVG + VOSviewer (.json) y Gephi (.gexf)", "Excel (.xlsx) de 5 hojas + script R (bibliometrix)", "Certificado local SHA-256 (0 bytes enviados)"],
            switchLabel: "¿Publicas varios artículos o diriges un grupo? Ver BIVEC Pro ($149 USD/año)",
            switchTo: "pro_annual"
          }
        };
        return specs[lang] || specs.es;
      }
      if (c.trigger === "sociogram_dossier_kit") {
        const lang = getPwLang();
        const specs = {
          en: {
            badge: "Sociogram & ONA · One-Time Dossier",
            title: "School / HR Dossier Kit (.zip)",
            price: "$29 USD",
            term: "one-time payment · no subscription · 0-PII browser-local",
            cta: "Unlock Dossier Kit ($29 USD)",
            bullets: [
              "Editable Word (.docx) Psychopedagogical / ONA Report with 0-PII compliance stamp, 600 DPI Target & Z-Map charts, risk flags, and balanced groups",
              "Watermark-free 600 DPI PNGs + editable SVG vectors ready for leadership or counselor review",
              "Multi-sheet Excel (.xlsx) workbook (Coie-Dodge/Moreno/ISI, ONA Brandes, Dept E-I Silos, Balanced Groups)",
              "Printable A4 0-PII paper nomination sheet + reproducible R (igraph) script (0 bytes uploaded)"
            ],
            switchLabel: "Managing multiple classrooms or teams? See BIVEC Pro ($149 USD/year)",
            switchTo: "pro_annual"
          },
          pt: {
            badge: "Sociograma & ONA · Dossiê Único",
            title: "Dossiê Psicopedagógico / ONA (.zip)",
            price: "$29 USD",
            term: "pagamento único · sem assinatura · 0-PII local (LGPD)",
            cta: "Desbloquear Dossiê ($29 USD)",
            bullets: [
              "Relatório Word (.docx) editável com selo LGPD 0-PII, gráficos 600 DPI (Alvo + Quadrantes Z), alertas ISI e grupos equilibrados",
              "Figuras em 600 DPI (.png) sem marca d'água + vetores SVG editáveis",
              "Excel (.xlsx) multi-abas (Coie-Dodge/Moreno/ISI, ONA Brandes, Silos E-I por setor e Grupos Equilibrados)",
              "Ficha A4 imprimível 0-PII em papel + script reproduzível R (igraph) · 0 bytes enviados"
            ],
            switchLabel: "Atende várias turmas ou equipes de RH? Ver BIVEC Pro ($149 USD/ano)",
            switchTo: "pro_annual"
          },
          fr: {
            badge: "Sociogramme & ONA · Dossier Unique",
            title: "Dossier Psychopédagogique / ONA (.zip)",
            price: "29\u00a0$ USD",
            term: "paiement unique · sans abonnement · 0-PII local (RGPD)",
            cta: "Débloquer le Dossier (29\u00a0$ USD)",
            bullets: [
              "Rapport Word (.docx) modifiable avec bandeau RGPD 0-PII, graphiques 600 DPI (Cible + Quadrants Z), alertes ISI et groupes équilibrés",
              "Figures haute résolution 600 DPI (.png) sans filigrane + vecteurs SVG éditables",
              "Classeur Excel (.xlsx) multi-onglets (Coie-Dodge/Moreno/ISI, ONA Brandes, Silos E-I et Groupes Équilibrés)",
              "Fiche papier A4 0-PII imprimable + script reproductible R (igraph) · 0 octet téléversé"
            ],
            switchLabel: "Plusieurs classes ou équipes RH ? Voir BIVEC Pro (149\u00a0$ USD/an)",
            switchTo: "pro_annual"
          },
          es: {
            badge: "Sociograma y ONA · Pago único",
            title: "Dossier Psicopedagógico / ONA (.zip)",
            price: "$29 USD",
            term: "pago único · sin suscripción · 0-PII local (LOPDGDD / RGPD)",
            cta: "Desbloquear Dossier ($29 USD)",
            bullets: [
              "Informe Word (.docx) editable con sello 0-PII, gráficos 600 DPI (Diana + Cuadrantes Z), alertas ISI y grupos equilibrados",
              "Figuras 600 DPI (.png) sin marcas de agua + vectores SVG editables",
              "Excel (.xlsx) multi-hoja (Coie-Dodge/Moreno/ISI, ONA Brandes, Silos E-I por departamento y Grupos Equilibrados)",
              "Ficha A4 imprimible 0-PII en papel + script reproducible R (igraph) · 0 bytes enviados"
            ],
            switchLabel: "¿Gestionas varios cursos o departamentos? Ver BIVEC Pro ($149 USD/año)",
            switchTo: "pro_annual"
          }
        };
        return specs[lang] || specs.es;
      }
      if (c.trigger === "studio_manuscript_pass") {
        const lang = getPwLang();
        const L = {
          en: {
            badge: "BIVEC Studio · One-Time Pass",
            title: "Publication Kit (.zip) — Journal-Ready",
            price: "$29 USD",
            term: "one-time payment · no subscription · 100% local in browser",
            cta: "Unlock Publication Kit ($29 USD)",
            bullets: [
              "Journal-ready 600 DPI lossless TIFF + 600 DPI PNG + editable vector SVG",
              "Editable Word (.docx) with Table 1 / results, figure legend, and ready-to-paste Methods paragraph",
              "Matching reproducible R (.R) and Python (.py) scripts with your exact analysis settings",
              "Offline SHA-256 verification certificate (0 bytes uploaded · 100% browser-local)"
            ]
          },
          pt: {
            badge: "BIVEC Studio · Passe Único",
            title: "Pacote Editorial (.zip) — Pronto para Revista",
            price: "$29 USD",
            term: "pagamento único · sem assinatura · 100% local (LGPD/CEP)",
            cta: "Desbloquear Pacote Editorial ($29 USD)",
            bullets: [
              "Figuras prontas para revista em TIFF 600 DPI sem perdas + PNG 600 DPI + SVG vetorial editável",
              "Word (.docx) editável com Tabela 1 / resultados, legenda e texto de Métodos pronto para tese ou artigo",
              "Scripts reprodutíveis em R (.R) e Python (.py) com os parâmetros exatos da sua análise",
              "Certificado offline SHA-256 de processamento local (0 bytes enviados · apto CEP/CONEP e LGPD)"
            ]
          },
          fr: {
            badge: "BIVEC Studio · Pass Unique",
            title: "Pack Publication (.zip) — Prêt pour Revue",
            price: "29\u00a0$ USD",
            term: "paiement unique · sans abonnement · 100 % local (RGPD)",
            cta: "Débloquer le Pack Publication (29\u00a0$ USD)",
            bullets: [
              "Figures prêtes pour revue : TIFF 600 DPI sans perte + PNG 600 DPI + SVG vectoriel éditable",
              "Document Word (.docx) éditable : Tableau 1 / résultats, légende et paragraphe Méthodes & Résultats",
              "Scripts reproductibles R (.R) + Python (.py) correspondant exactement à vos paramètres",
              "Certificat hors-ligne SHA-256 de traitement local (0 octet envoyé · conforme RGPD / IRB)"
            ]
          },
          de: {
            badge: "BIVEC Studio · Einmalpass",
            title: "Publikationspaket (.zip) — Druckfertig",
            price: "$29 USD",
            term: "einmalige Zahlung · kein Abo · 100 % lokal (DSGVO)",
            cta: "Publikationspaket freischalten ($29 USD)",
            bullets: [
              "Druckfertige 600-DPI-TIFF-Grafik (verlustfrei) + 600-DPI-PNG + editierbare Vektor-SVG",
              "Editierbares Word-Dokument (.docx) mit Tabelle 1, Abbildungslegende und fertigem Methodenteil",
              "Reproduzierbare R- (.R) und Python-Skripte (.py) exakt passend zu Ihren Einstellungen",
              "Offline-SHA-256-Prüfzertifikat für lokale Verarbeitung (0 Bytes hochgeladen · DSGVO-konform)"
            ]
          },
          es: {
            badge: "BIVEC Studio · Pago único",
            title: "Paquete Editorial (.zip) — Listo para Tesis o Revista",
            price: "$29 USD",
            term: "pago único · sin suscripción · 100 % privado en tu navegador",
            cta: "Desbloquear Paquete Editorial ($29 USD)",
            bullets: [
              "Figuras de alta resolución listas para revista: TIFF 600 DPI sin pérdida + PNG 600 DPI + SVG editable",
              "Word (.docx) editable con Tabla 1 / resultados, pie de figura y párrafo de Métodos listo para pegar",
              "Código reproducible en R (.R) y Python (.py) con los parámetros exactos de tu análisis",
              "Certificado local SHA-256 que demuestra procesamiento sin subir archivos (apto comité de ética)"
            ]
          }
        };
        return L[lang] || L.es;
      }
      if (c.trigger === "informe_pt") {
        return {
          badge: "Passe Único · Sem assinatura",
          title: "Relatório Word (.docx) Editável + Marca Branca (CRP)",
          price: "$29 USD",
          term: "pagamento único · sem assinatura · 100% local (LGPD)",
          cta: "Desbloquear Word + Marca Branca ($29 USD)",
          bullets: [
            "Edite e baixe relatórios Word (.docx) profissionais sem marca d'água BIVEC",
            "Insira seu logotipo, nome, CRP e assinatura direto no PDF e no Word",
            "Válido em todos os 5 testes PT-BR + Pacote Editorial 600 DPI no BIVEC Studio"
          ],
          switchLabel: "Atende vários pacientes ou pesquisa o ano todo? Ver BIVEC Pro ($149 USD/ano)",
          switchTo: "pro_annual"
        };
      }
      if (!c.studyCode && (c.trigger === "study_pass" || c.trigger === "account_plan" || c.trigger === "report_logo" || c.trigger === "team_workspace" || c.trigger === "battery_one")) {
        if (getPwLang() === "pt") {
          return {
            badge: "Passe Único · Pagamento único",
            title: c.trigger === "report_logo" ? "Seu logo nos relatórios ($29 USD)" : "Passe Único (1 estudo / relatório)",
            price: "$29 USD",
            term: "pagamento único · sem assinatura · 100% local (LGPD)",
            cta: "Ativar Passe Único ($29 USD)",
            bullets: [
              "Relatórios Word (.docx) editáveis com sua marca/CRP e sem marca d'água BIVEC",
              "Pacote Editorial 600 DPI (TIFF, Word, scripts R/Python) no BIVEC Studio",
              "100% processado no navegador (0 bytes enviados · garantia de 14 dias)"
            ],
            switchLabel: "Avalia o ano todo ou orienta alunos? Ver BIVEC Pro ($149 USD/ano)",
            switchTo: "pro_annual"
          };
        }
        return {
          badge: "Pase de Estudio · Pago único",
          title: c.trigger === "report_logo" ? "Tu logo en 1 grupo puntual ($29 USD)" : "Pase de Estudio (para 1 grupo)",
          price: "$29 USD",
          term: "pago único · sin suscripción · hasta 500 personas",
          cta: "Activar Pase de Estudio ($29 USD)",
          bullets: [
            "Amplía 1 grupo hasta 500 personas en los 6 instrumentos con cuenta (4 universales + NOM-035 MX y MDT-58 EC)",
            "Descarga todos los informes en 1 .zip + Carpeta Técnica de apoyo Word/Excel (NOM-035 MX, MDT-58 EC, SUNAFIL PE, Res. 2764 CO, CEAL-SM CL o F-PSICO ES)",
            "Tu propio logo en los informes de ese grupo (sin marca BIVEC)",
            "Une 2 tests seguidos en 1 solo enlace (Big Five, PHQ-9/GAD-7, Vocacional o Burnout CBI-19)"
          ],
          switchLabel: "¿Evalúas todo el año o necesitas espacios separados? Ver BIVEC Pro ($149 USD/año)",
          switchTo: "pro_annual"
        };
      }
      return {
        badge: "Pase de Estudio · Pago único",
        title: "Ampliar este grupo hasta 500 personas",
        price: "$29 USD",
        term: "pago único · sin suscripción · conserva tus respuestas",
        cta: "Ampliar este grupo ($29 USD)",
        bullets: [
          totalN > 0 ? `Conserva tus ${totalN} respuestas y amplía el cupo hasta 500 personas` : "Amplía el cupo hasta 500 personas en este grupo (piloto comercial 25 · beca académica 200)",
          "Descarga todos los PDFs individuales de este grupo en 1 solo .zip (1 clic)",
          "Tu propio logo en los PDFs de este grupo (sin marca BIVEC)"
        ],
        switchLabel: "¿Evalúas todo el año? Ver BIVEC Pro ($149 USD/año)",
        switchTo: "pro_annual"
      };
    }

    // pro_annual
    if (c.trigger === "studio_manuscript_pass") {
      const lang = getPwLang();
      const PRO_L = {
        en: {
          badge: "BIVEC Pro · Annual Plan",
          title: "BIVEC Pro (Unlimited Studies & Publication Kits)",
          price: "$149 USD",
          term: "/ year · 1 annual payment (pays for itself from 6 papers)",
          cta: "Activate BIVEC Pro ($149 USD/year)",
          bullets: [
            "Unlimited 600 DPI TIFF + editable Word (.docx) + R/Python Publication Kits across all 8 Studio modules",
            "Unlimited research projects and student theses throughout the year (100% browser-local, 0 bytes uploaded)",
            "Custom lab or clinic branding on reports + separate workspaces per project or research group",
            "Cancel anytime · international receipt (USD) & 14-day refund guarantee"
          ],
          switchLabel: "Just 1 study or manuscript? See One-Time Pass ($29 USD)",
          switchTo: "study_pass"
        },
        pt: {
          badge: "BIVEC Pro · Plano Anual",
          title: "BIVEC Pro (Estudos e Pacotes Ilimitados)",
          price: "$149 USD",
          term: "/ ano · 1 pagamento anual (se paga a partir de 6 estudos)",
          cta: "Ativar BIVEC Pro ($149 USD/ano)",
          bullets: [
            "Pacotes ilimitados com TIFF 600 DPI, Word (.docx) editável e scripts R/Python nos 8 módulos do Studio",
            "Ideal para orientadores, grupos de pesquisa, mestrados e consultorias ao longo do ano inteiro",
            "Sua marca/logotipo nos relatórios + espaços separados por projeto, linha de pesquisa ou cliente",
            "Cancele quando quiser · recibo internacional (USD) e garantia de reembolso de 14 dias"
          ],
          switchLabel: "Apenas 1 estudo ou artigo pontual? Ver Passe Único ($29 USD)",
          switchTo: "study_pass"
        },
        fr: {
          badge: "BIVEC Pro · Abonnement Annuel",
          title: "BIVEC Pro (Études & Packs Illimités)",
          price: "$149 USD",
          term: "/ an · 1 paiement annuel (rentabilisé dès 6 études)",
          cta: "Activer BIVEC Pro ($149 USD/an)",
          bullets: [
            "Packs Publication illimités (TIFF 600 DPI, Word .docx éditable, scripts R/Python) sur les 8 modules Studio",
            "Idéal pour équipes de recherche, directeurs de thèse et cliniques (100 % local, conforme RGPD)",
            "Logo personnalisé sur vos rapports + espaces dédiés par projet ou laboratoire",
            "Résiliation libre à tout moment · reçu international (USD) et garantie satisfait ou remboursé 14 jours"
          ],
          switchLabel: "Un seul manuscrit ou étude ? Voir le Pass Unique ($29 USD)",
          switchTo: "study_pass"
        },
        de: {
          badge: "BIVEC Pro · Jahresplan",
          title: "BIVEC Pro (Unbegrenzte Studien & Pakete)",
          price: "$149 USD",
          term: "/ Jahr · 1 Jahreszahlung (amortisiert sich ab 6 Studien)",
          cta: "BIVEC Pro aktivieren ($149 USD/Jahr)",
          bullets: [
            "Unbegrenzte Publikationspakete (600-DPI-TIFF, Word .docx, R-/Python-Skripte) in allen 8 Studio-Modulen",
            "Ideal für Arbeitsgruppen, Doktorandenbetreuung und Kliniken (100 % lokal im Browser, DSGVO-konform)",
            "Eigenes Institutslogo auf Berichten + getrennte Arbeitsbereiche pro Projekt oder Klinik",
            "Jederzeit kündbar · internationale Quittung (USD) & 14-Tage-Geld-zurück-Garantie"
          ],
          switchLabel: "Nur eine einzelne Studie? Einmalpass ansehen ($29 USD)",
          switchTo: "study_pass"
        },
        es: {
          badge: "BIVEC Pro · Plan anual",
          title: "BIVEC Pro (todos tus estudios y paquetes)",
          price: "$149 USD",
          term: "/ año · 1 pago anual (se amortiza desde el 6.º estudio)",
          cta: "Activar BIVEC Pro ($149 USD/año)",
          bullets: [
            "Paquetes Editoriales ilimitados (TIFF 600 DPI, Word .docx editable, R + Python) en los 8 módulos de Studio",
            "Grupos ilimitados (hasta 2.000 personas) y carpetas técnicas de apoyo en 6 países para evaluaciones psicosociales",
            "Tu propio logo en todos tus informes + espacios separados por investigación, colegio o cliente",
            "Cancelas cuando quieras · recibo internacional (USD) emitido por la pasarela y garantía de reembolso de 14 días"
          ],
          switchLabel: "¿Solo 1 tesis o artículo puntual? Ver Pago Único ($29 USD)",
          switchTo: "study_pass"
        }
      };
      return PRO_L[lang] || PRO_L.es;
    }

    let title = "BIVEC Pro (todos tus estudios)";
    let bullets = [
      "Grupos ilimitados (hasta 2.000 personas) + Carpetas Técnicas de apoyo .zip en 6 países (MX NOM-035, EC MDT-58, CO Res. 2764, PE SUNAFIL, CL CEAL-SM y ES F-PSICO 4.1)",
      "Informes de Evolución longitudinal por participante (T1 → Tn con índice RCI) ilimitados y sin marca",
      "Tu propio logo en todos tus PDFs y Word (1 a 1 y grupales, sin marca BIVEC)",
      "2 tests seguidos en grupos ilimitados + espacios separados por centro, colegio o cliente"
    ];
    if (c.trigger === "report_logo") {
      title = "Tu logo en todos tus PDFs";
    } else if (c.trigger === "evolution_pdf") {
      title = "PDFs de Evolución (T1 → Tn) ilimitados";
      bullets = [
        "Descarga PDFs de Evolución longitudinal (gráfica T1 → Tn e índice de cambio fiable RCI) sin límite",
        "Tu propio logo en todos tus informes individuales y grupales (sin marca BIVEC)",
        "Grupos ilimitados (hasta 2.000 personas) + 2 tests en grupos + .zip completo",
        "Espacios separados por consultorio, colegio o cliente (Carpetas gratis siempre)"
      ];
    } else if (c.trigger === "team_workspace") {
      title = "Espacios separados por centro o cliente";
      bullets = [
        "Separa consultorio, colegio o clientes: cada espacio guarda sus propios estudios e historial",
        "Logo, evaluador y encabezado independientes en los PDFs de cada espacio",
        "Incluye todo BIVEC Pro: hasta 2.000 por grupo, 2 tests seguidos y .zip siempre",
        "Nota: si solo quieres ordenar estudios dentro de este espacio, las Carpetas son gratis"
      ];
    } else if (c.trigger === "battery_chain") {
      title = "2 tests seguidos en todos tus grupos";
    } else if (c.trigger === "account_plan") {
      title = "BIVEC Pro (todos tus estudios)";
    }

    if (c.trigger === "informe_pt" || getPwLang() === "pt") {
      return {
        badge: "BIVEC Pro · Plano Anual",
        title: "BIVEC Pro (Relatórios e Pacotes Ilimitados)",
        price: "$149 USD",
        term: "/ ano · 1 pagamento anual (se paga a partir de 6 passes)",
        cta: "Ativar BIVEC Pro ($149 USD/ano)",
        bullets: [
          "Relatórios Word (.docx) e PDF ilimitados com seu logotipo e CRP (sem marca BIVEC)",
          "Todos os 5 testes PT-BR + Pacotes Editoriais 600 DPI (TIFF, Word, R/Python) no Studio",
          "Cancele quando quiser · recibo internacional e garantia de 14 dias"
        ],
        switchLabel: "Apenas 1 relatório ou estudo pontual? Ver Passe Único ($29 USD)",
        switchTo: "study_pass"
      };
    }

    return {
      badge: "BIVEC Pro · Plan anual",
      title,
      price: "$149 USD",
      term: "/ año · 1 pago anual (se amortiza desde el 6.º grupo)",
      cta: "Activar BIVEC Pro ($149 USD/año)",
      bullets,
      switchLabel: "¿Solo 1 grupo puntual? Ver Pase de Estudio ($29 USD pago único)",
      switchTo: "study_pass"
    };
  }

  function getPwLang() {
    if (global.BivecI18n && typeof global.BivecI18n.getLang === "function") return global.BivecI18n.getLang();
    var p = (typeof location !== "undefined" && location.pathname) || "/";
    var m = p.match(/^\/(en|pt|fr|de)(?:\/|$)/);
    if (m) return m[1];
    var l = (String((typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || "es").slice(0, 2)).toLowerCase();
    return (l === "en" || l === "pt" || l === "fr" || l === "de") ? l : "es";
  }

  const PW_UI_MAP = {
    es: {
      close: "Cerrar", back: "← Volver", continueBtn: "Continuar", backPlan: "← Volver al plan",
      passTab: "Pase de Estudio", passSub: "$29 USD pago único",
      proTab: "BIVEC Pro", proSub: "$149 USD / año", choosePlan: "Elegir plan",
      lblGroup: "Grupo:", lblKit: "Paquete:", lblApply: "Se aplicará a:", lblSpace: "Espacio:",
      proformaLink: "¿Tu universidad o tesorería pide cotización? Descargar Proforma PDF\u00A0→",
      trustPass: "Pago único vía Creem (tarjeta, Google/Apple Pay) · Sin suscripción · Reembolso 14 días",
      trustPro: "Plan anual vía Creem (tarjeta, Google/Apple Pay) · Cancelas cuando quieras · Reembolso 14 días",
      reqBadge: "Activación directa", reqTitle: "Activar:",
      reqDesc: "Déjanos tu correo para enviarte el enlace directo de pago (tarjeta, Google Pay o Apple Pay) y activar tu acceso desde <strong>lab@somosbivec.com</strong> en menos de 24 h hábiles.",
      reqEmailLbl: "Tu correo electrónico", reqEmailPh: "nombre@institucion.com",
      reqOrgLbl: "Nombre, universidad, clínica o empresa", reqOrgPh: "Ej. Universidad / Clínica Norte",
      reqBtn: "Solicitar enlace de pago y activación", reqProforma: "Descargar Proforma PDF institucional ↓",
      authBadge: "Último paso (10 s)", authNew: "Soy nuevo", authNewSub: "Crear cuenta gratis",
      authHas: "Ya tengo cuenta", authHasSub: "Iniciar sesión",
      authRegPass: "Crea tu cuenta para guardar tu Pase de Estudio", authRegPro: "Crea tu cuenta para activar BIVEC Pro",
      authLogPass: "Inicia sesión para guardar tu Pase de Estudio", authLogPro: "Inicia sesión para activar BIVEC Pro",
      authDescPass: "Tu Pase de Estudio ($29 USD pago único, sin suscripción) queda vinculado a tu cuenta para descargar tus archivos desde cualquier dispositivo.",
      authDescPro: "BIVEC Pro ($149 USD/año) se guarda en tu cuenta para usarlo en todos tus estudios y dispositivos.",
      authNameLbl: "Tu nombre o institución", authNamePh: "Ej. Ana Torres / Universidad",
      authPwLbl: "Contraseña (mín. 8 caracteres)", authRegBtn: "Crear cuenta y continuar al pago →",
      authLogBtn: "Entrar y continuar al pago →", authForgot: "¿Olvidaste tu contraseña?",
      actTitle: "Confirmando tu pago...", actDesc: "Estamos activando tu acceso automáticamente. Esto toma un par de segundos.",
      okTitle: "¡Listo, ya está activo!", okDescAuto: "Actualizando tus opciones ahora...", okDescManual: "Tu acceso ya quedó activo en tu cuenta. Pulsa Continuar para usar tus descargas.",
      payCancelled: "El pago fue cancelado o no se completó. Puedes reintentar cuando quieras sin cargos duplicados.",
      payStillPending: "Tu pago sigue procesándose. Pulsa «Verificar activación de nuevo» en unos segundos o recarga esta página.",
      retryVerifyBtn: "Verificar activación de nuevo",
      profBadge: "Proforma oficial PDF", profTitle: "Descargar Proforma para compras / tesorería",
      profDesc: "Genera tu cotización formal en PDF A4 con código correlativo, RUC/RFC/RUT/NIT/NIF-IVA, cláusula de anonimato 0-PII y garantía de 14 días.",
      profOrgLbl: "Empresa, colegio, clínica o universidad", profOrgPh: "Ej. Consultora SST / Empresa S.A.",
      profTaxLbl: "RUC / NIT / RFC / RUT / NIF-IVA", profTaxPh: "Ej. 1791234567001 / RFC / RUT",
      profCtyLbl: "País", profCtyPh: "Ej. Ecuador, México, Perú, Colombia, Chile, España",
      profBtn: "Descargar Proforma PDF", profGen: "Generando PDF...",
      pdfSub: "Psicometría abierta y cumplimiento psicosocial - somosbivec.com",
      pdfQuoteNo: "PROFORMA N.o ", pdfDate: "Fecha: ", pdfValid: "Validez: 30 días",
      pdfClient: "Cliente / Institución:", pdfTax: "RUC / NIT / RFC / RUT / NIF:", pdfCountry: "País:",
      pdfConcept: "Concepto", pdfQty: "Cant.", pdfTotalCol: "Total (USD)", pdfGrandTotal: "TOTAL A PAGAR: USD ",
      pdfDefOrg: "Institución solicitante", pdfDefTax: "Por definir", pdfDefCty: "Latinoamérica / España",
      pdfDescSuffix: " - Acceso en somosbivec.com, informes editables Word (.docx), Excel operativo (.xlsx), PDF gerencial y garantía de 14 días.",
      pdfPriv: "Privacidad 0-PII por diseño: BIVEC Open Lab no recopila nombres civiles, documentos de identidad, correos ni direcciones IP de los participantes evaluados (compatible con LOPDP Ecuador, Ley 1581 Colombia, Nueva LFPDPPP 2025 México, Ley 29733 Perú, Ley 19.628 Chile y RGPD España).",
      pdfPayPrefix: "Instrucciones de pago y activación: ",
      pdfPayNote: "Documento de referencia institucional. Pago en línea en USD vía Creem (tarjeta internacional, Google Pay, Apple Pay o Alipay) desde https://somosbivec.com/planes/ o activación asistida vía lab@somosbivec.com indicando el código {CODE}. Garantía de reembolso completo de 14 días calendario."
    },
    pt: {
      close: "Fechar", back: "← Voltar", continueBtn: "Continuar", backPlan: "← Voltar ao plano",
      passTab: "Passe Único", passSub: "$29 USD pagamento único",
      proTab: "BIVEC Pro", proSub: "$149 USD / ano", choosePlan: "Escolher plano",
      lblGroup: "Grupo:", lblKit: "Pacote:", lblApply: "Aplicado a:", lblSpace: "Espaço:",
      proformaLink: "Sua universidade ou instituição exige orçamento? Baixar Proforma PDF\u00A0→",
      trustPass: "Pagamento único via Creem (cartão, Google/Apple Pay) · Sem assinatura · Reembolso 14 dias",
      trustPro: "Plano anual via Creem (cartão, Google/Apple Pay) · Cancele quando quiser · Reembolso 14 dias",
      reqBadge: "Ativação direta", reqTitle: "Ativar:",
      reqDesc: "Deixe seu e-mail para receber o link direto de pagamento (cartão, Google Pay ou Apple Pay) e ativar seu acesso via <strong>lab@somosbivec.com</strong> em até 24 h úteis.",
      reqEmailLbl: "Seu e-mail", reqEmailPh: "nome@instituicao.edu.br",
      reqOrgLbl: "Nome, universidade ou instituição", reqOrgPh: "Ex. USP / Hospital Universitário",
      reqBtn: "Solicitar link de pagamento e ativação", reqProforma: "Baixar Proforma PDF institucional ↓",
      authBadge: "Último passo (10 s)", authNew: "Sou novo", authNewSub: "Criar conta grátis",
      authHas: "Já tenho conta", authHasSub: "Entrar",
      authRegPass: "Crie sua conta para salvar seu Passe Único", authRegPro: "Crie sua conta para ativar o BIVEC Pro",
      authLogPass: "Entre para salvar seu Passe Único", authLogPro: "Entre para ativar o BIVEC Pro",
      authDescPass: "Seu Passe Único ($29 USD, sem assinatura) fica vinculado à sua conta para baixar seus pacotes em qualquer dispositivo.",
      authDescPro: "O BIVEC Pro ($149 USD/ano) fica salvo na sua conta para todos os seus estudos e dispositivos.",
      authNameLbl: "Seu nome ou instituição", authNamePh: "Ex. Ana Silva / Universidade",
      authPwLbl: "Senha (mín. 8 caracteres)", authRegBtn: "Criar conta e ir para o pagamento →",
      authLogBtn: "Entrar e ir para o pagamento →", authForgot: "Esqueceu sua senha?",
      actTitle: "Confirmando seu pagamento...", actDesc: "Estamos ativando seu acesso automaticamente. Leva apenas alguns segundos.",
      okTitle: "Pronto, acesso ativo!", okDescAuto: "Atualizando suas opções agora...", okDescManual: "Seu acesso já está ativo na sua conta. Clique em Continuar para baixar seus arquivos.",
      payCancelled: "O pagamento foi cancelado ou não foi concluído. Você pode tentar novamente sem cobrança duplicada.",
      payStillPending: "Seu pagamento ainda está sendo processado. Clique em «Verificar novamente» em alguns segundos ou recarregue a página.",
      retryVerifyBtn: "Verificar ativação novamente",
      profBadge: "Proforma oficial PDF", profTitle: "Baixar Proforma para compras / universidade",
      profDesc: "Gere sua cotação formal em PDF A4 com código sequencial, CNPJ/NIF, cláusula de privacidade 0-PII (LGPD) e garantia de 14 dias.",
      profOrgLbl: "Universidade, hospital, clínica ou empresa", profOrgPh: "Ex. Universidade Federal / Clínica",
      profTaxLbl: "CNPJ / NIF / Tax ID", profTaxPh: "Ex. 12.345.678/0001-99",
      profCtyLbl: "País", profCtyPh: "Ex. Brasil, Portugal",
      profBtn: "Baixar Proforma PDF", profGen: "Gerando PDF...",
      pdfSub: "Ciência aberta, bioestatística e psicometria - somosbivec.com",
      pdfQuoteNo: "PROFORMA N.o ", pdfDate: "Data: ", pdfValid: "Validade: 30 dias",
      pdfClient: "Cliente / Instituição:", pdfTax: "CNPJ / NIF / Tax ID:", pdfCountry: "País:",
      pdfConcept: "Descrição", pdfQty: "Qtd.", pdfTotalCol: "Total (USD)", pdfGrandTotal: "TOTAL A PAGAR: USD ",
      pdfDefOrg: "Instituição solicitante", pdfDefTax: "A definir", pdfDefCty: "Brasil / Portugal",
      pdfDescSuffix: " - Acesso em somosbivec.com, relatórios editáveis Word (.docx), figuras 600 DPI / scripts R e garantia de 14 dias.",
      pdfPriv: "Privacidade 0-PII por design: o BIVEC Open Lab processa arquivos 100% localmente no navegador sem enviar dados identificáveis (compatível com LGPD, CEP/CONEP e RGPD).",
      pdfPayPrefix: "Instruções de pagamento e ativação: ",
      pdfPayNote: "Documento de referência institucional. Pagamento on-line em USD via Creem (cartão internacional, Google Pay, Apple Pay ou Alipay) em https://somosbivec.com/pt/planos/ ou ativação assistida via lab@somosbivec.com citando o código {CODE}. Garantia de reembolso de 14 dias."
    },
    en: {
      close: "Close", back: "← Back", continueBtn: "Continue", backPlan: "← Back to plan",
      passTab: "One-Time Pass", passSub: "$29 USD one-time",
      proTab: "BIVEC Pro", proSub: "$149 USD / year", choosePlan: "Choose plan",
      lblGroup: "Group:", lblKit: "Bundle:", lblApply: "Applies to:", lblSpace: "Workspace:",
      proformaLink: "Need a formal quote for grant or department reimbursement? Download Proforma PDF\u00A0→",
      trustPass: "One-time USD payment via Creem (card, Google/Apple Pay) · No subscription · International receipt & 14-day refund",
      trustPro: "Annual USD plan via Creem (card, Google/Apple Pay) · Cancel anytime · International receipt & 14-day refund",
      reqBadge: "Direct activation", reqTitle: "Activate:",
      reqDesc: "Enter your email to receive a direct payment link (card, Google Pay, or Apple Pay) and activate your access from <strong>lab@somosbivec.com</strong> within 24 business hours.",
      reqEmailLbl: "Your email address", reqEmailPh: "name@university.edu",
      reqOrgLbl: "Name, university, lab, or clinic", reqOrgPh: "e.g., State University Research Lab",
      reqBtn: "Request payment link & activation", reqProforma: "Download institutional Proforma PDF ↓",
      authBadge: "Final step (10 s)", authNew: "New here", authNewSub: "Create free account",
      authHas: "Have an account", authHasSub: "Sign in",
      authRegPass: "Create your account to save your One-Time Pass", authRegPro: "Create your account to activate BIVEC Pro",
      authLogPass: "Sign in to save your One-Time Pass", authLogPro: "Sign in to activate BIVEC Pro",
      authDescPass: "Your One-Time Pass ($29 USD, no subscription) is linked to your account so you can re-download your publication kit from any device.",
      authDescPro: "BIVEC Pro ($149 USD/year) unlocks unlimited studies and publication kits across all your devices.",
      authNameLbl: "Your name or institution", authNamePh: "e.g., Dr. Alex Rivera / University Lab",
      authPwLbl: "Password (min. 8 characters)", authRegBtn: "Create account & continue to payment →",
      authLogBtn: "Sign in & continue to payment →", authForgot: "Forgot your password?",
      actTitle: "Confirming your payment...", actDesc: "We are activating your access automatically. This usually takes a few seconds.",
      okTitle: "All set — access unlocked!", okDescAuto: "Updating your workspace now...", okDescManual: "Your access is now active on your account. Click Continue to proceed with your exports.",
      payCancelled: "Payment was cancelled or did not complete. You can try again anytime without duplicate charges.",
      payStillPending: "Your payment is still processing. Click «Check activation again» in a few seconds or reload this page.",
      retryVerifyBtn: "Check activation again",
      profBadge: "Official Proforma PDF", profTitle: "Download Proforma Quote for Grant / Procurement",
      profDesc: "Generate a formal A4 PDF quote with reference number, Tax ID/VAT/EIN, Zero-Upload local-processing privacy clause, and 14-day refund guarantee.",
      profOrgLbl: "University, lab, hospital, or organization", profOrgPh: "e.g., Department of Biostatistics",
      profTaxLbl: "EIN / VAT / Tax ID", profTaxPh: "e.g., EIN / VAT ID",
      profCtyLbl: "Country", profCtyPh: "e.g., United States, United Kingdom, Canada",
      profBtn: "Download Proforma PDF", profGen: "Generating PDF...",
      pdfSub: "Open-science biostatistics & publication graphics - somosbivec.com",
      pdfQuoteNo: "PROFORMA NO. ", pdfDate: "Date: ", pdfValid: "Valid: 30 days",
      pdfClient: "Client / Institution:", pdfTax: "Tax ID / VAT / EIN:", pdfCountry: "Country:",
      pdfConcept: "Description", pdfQty: "Qty", pdfTotalCol: "Total (USD)", pdfGrandTotal: "TOTAL DUE: USD ",
      pdfDefOrg: "Requesting Institution", pdfDefTax: "To be specified", pdfDefCty: "International",
      pdfDescSuffix: " - Access on somosbivec.com, editable Word (.docx) manuscripts, 600 DPI TIFF/PNG figures, reproducible R/Python scripts, and 14-day refund guarantee.",
      pdfPriv: "Zero-Upload Privacy by Design: BIVEC Open Lab runs 100% client-side in the browser and does not upload raw clinical files to external servers (100% browser-local architecture).",
      pdfPayPrefix: "Payment & activation instructions: ",
      pdfPayNote: "Institutional reference quote. Pay online in USD via Creem (card, Google Pay, Apple Pay, or Alipay) at https://somosbivec.com/en/plans/ or request assisted activation via lab@somosbivec.com referencing code {CODE}. Full 14-day calendar refund guarantee."
    },
    fr: {
      close: "Fermer", back: "← Retour", continueBtn: "Continuer", backPlan: "← Retour à la formule",
      passTab: "Pass Unique", passSub: "29 $ USD unique",
      proTab: "BIVEC Pro", proSub: "149 $ USD / an", choosePlan: "Choisir une formule",
      lblGroup: "Groupe :", lblKit: "Pack :", lblApply: "Appliqué à :", lblSpace: "Espace :",
      proformaLink: "Besoin d'un devis pour votre université ou laboratoire ? Télécharger la Proforma PDF\u00A0→",
      trustPass: "Paiement unique via Creem (carte, Google/Apple Pay) · Sans abonnement · Remboursement 14 jours",
      trustPro: "Abonnement annuel via Creem (carte, Google/Apple Pay) · Résiliable à tout moment · Garantie 14 jours",
      reqBadge: "Activation directe", reqTitle: "Activer :",
      reqDesc: "Indiquez votre e-mail pour recevoir un lien de paiement direct (carte, Google Pay ou Apple Pay) et activer votre accès via <strong>lab@somosbivec.com</strong> sous 24 h ouvrées.",
      reqEmailLbl: "Votre adresse e-mail", reqEmailPh: "nom@universite.fr",
      reqOrgLbl: "Nom, université, hôpital ou laboratoire", reqOrgPh: "Ex. Université / CHU",
      reqBtn: "Demander le lien de paiement et l'activation", reqProforma: "Télécharger un devis Proforma PDF ↓",
      authBadge: "Dernière étape (10 s)", authNew: "Nouveau compte", authNewSub: "Inscription gratuite",
      authHas: "Déjà un compte", authHasSub: "Se connecter",
      authRegPass: "Créez votre compte pour sauvegarder votre Pass Unique", authRegPro: "Créez votre compte pour activer BIVEC Pro",
      authLogPass: "Connectez-vous pour sauvegarder votre Pass Unique", authLogPro: "Connectez-vous pour activer BIVEC Pro",
      authDescPass: "Votre Pass Unique (29 $ USD, sans abonnement) reste associé à votre compte sur tous vos appareils.",
      authDescPro: "BIVEC Pro (149 $ USD/an) reste actif pour tous vos manuscrits et appareils.",
      authNameLbl: "Votre nom ou institution", authNamePh: "Ex. Dr Claire Martin / CNRS",
      authPwLbl: "Mot de passe (8 caractères min.)", authRegBtn: "Créer le compte et passer au paiement →",
      authLogBtn: "Se connecter et passer au paiement →", authForgot: "Mot de passe oublié ?",
      actTitle: "Confirmation du paiement...", actDesc: "Activation automatique de votre accès en cours. Cela prend quelques secondes.",
      okTitle: "C'est prêt, accès activé !", okDescAuto: "Mise à jour de vos options en cours...", okDescManual: "Votre accès est désormais actif. Cliquez sur Continuer pour accéder à vos exports.",
      payCancelled: "Le paiement a été annulé ou n'a pas abouti. Vous pouvez réessayer à tout moment sans double facturation.",
      payStillPending: "Votre paiement est toujours en cours de traitement. Cliquez sur « Vérifier à nouveau » dans quelques secondes ou rechargez la page.",
      retryVerifyBtn: "Vérifier l'activation à nouveau",
      profBadge: "Devis Proforma PDF", profTitle: "Télécharger un devis Proforma pour votre laboratoire",
      profDesc: "Générez un devis formel PDF A4 avec numéro de référence, SIRET/TVA, clause de confidentialité RGPD (0 octet envoyé) et garantie 14 jours.",
      profOrgLbl: "Université, CHU, laboratoire ou entreprise", profOrgPh: "Ex. Laboratoire / CHU",
      profTaxLbl: "SIRET / TVA intracommunautaire", profTaxPh: "Ex. FR12345678901",
      profCtyLbl: "Pays", profCtyPh: "Ex. France, Belgique, Suisse, Canada",
      profBtn: "Télécharger la Proforma PDF", profGen: "Génération du PDF...",
      pdfSub: "Biostatistique et science ouverte - somosbivec.com",
      pdfQuoteNo: "DEVIS PROFORMA N.o ", pdfDate: "Date : ", pdfValid: "Validité : 30 jours",
      pdfClient: "Client / Institution :", pdfTax: "SIRET / N° TVA :", pdfCountry: "Pays :",
      pdfConcept: "Désignation", pdfQty: "Qté", pdfTotalCol: "Total (USD)", pdfGrandTotal: "TOTAL À PAYER : USD ",
      pdfDefOrg: "Institution demandeuse", pdfDefTax: "À préciser", pdfDefCty: "France / International",
      pdfDescSuffix: " - Accès sur somosbivec.com, exports Word (.docx), figures 600 DPI, scripts R/Python reproductibles et garantie 14 jours.",
      pdfPriv: "Confidentialité RGPD par conception : BIVEC Open Lab exécute les calculs 100 % localement dans le navigateur sans transfert de données personnelles (conforme RGPD / CNIL).",
      pdfPayPrefix: "Instructions de paiement et d'activation : ",
      pdfPayNote: "Devis institutionnel de référence. Paiement en ligne en USD via Creem (carte, Google Pay, Apple Pay ou Alipay) sur https://somosbivec.com/fr/tarifs/ ou activation assistée via lab@somosbivec.com avec le code {CODE}. Garantie remboursement 14 jours."
    },
    de: {
      close: "Schließen", back: "← Zurück", continueBtn: "Weiter", backPlan: "← Zurück zum Tarif",
      passTab: "Einmalpass", passSub: "29 $ USD einmalig",
      proTab: "BIVEC Pro", proSub: "149 $ USD / Jahr", choosePlan: "Tarif wählen",
      lblGroup: "Gruppe:", lblKit: "Paket:", lblApply: "Gilt für:", lblSpace: "Bereich:",
      proformaLink: "Benötigen Sie ein Angebot für Lehrstuhl oder Verwaltung? Proforma-PDF laden →",
      trustPass: "Einmalzahlung in USD · Kein Abo · Internationale Quittung (USD) & 14 Tage Geld-zurück-Garantie",
      trustPro: "Jahreslizenz in USD · Jederzeit kündbar · Internationale Quittung (USD) & 14 Tage Garantie",
      reqBadge: "Direktaktivierung", reqTitle: "Freischalten:",
      reqDesc: "Hinterlassen Sie Ihre E-Mail für den direkten Zahlungslink (Karte, Google Pay oder Apple Pay) und Aktivierung über <strong>lab@somosbivec.com</strong> innerhalb von 24 Std.",
      reqEmailLbl: "Ihre E-Mail-Adresse", reqEmailPh: "name@uni.de",
      reqOrgLbl: "Name, Universität, Klinik oder Institut", reqOrgPh: "z. B. Universitätsklinikum",
      reqBtn: "Zahlungslink & Freischaltung anfordern", reqProforma: "Institutionelle Proforma-PDF laden ↓",
      authBadge: "Letzter Schritt (10 Sek.)", authNew: "Neu hier", authNewSub: "Kostenloses Konto",
      authHas: "Bestehendes Konto", authHasSub: "Anmelden",
      authRegPass: "Konto erstellen, um Ihren Einmalpass zu speichern", authRegPro: "Konto erstellen, um BIVEC Pro zu aktivieren",
      authLogPass: "Anmelden, um Ihren Einmalpass zu speichern", authLogPro: "Anmelden, um BIVEC Pro zu aktivieren",
      authDescPass: "Ihr Einmalpass (29 $ USD, kein Abo) wird sicher in Ihrem Konto gespeichert und ist auf allen Geräten abrufbar.",
      authDescPro: "BIVEC Pro (149 $ USD/Jahr) schaltet alle Publikationspakete auf all Ihren Geräten frei.",
      authNameLbl: "Ihr Name oder Institut", authNamePh: "z. B. Dr. Anna Weber / Uni",
      authPwLbl: "Passwort (mind. 8 Zeichen)", authRegBtn: "Konto erstellen & weiter zur Zahlung →",
      authLogBtn: "Anmelden & weiter zur Zahlung →", authForgot: "Passwort vergessen?",
      actTitle: "Zahlung wird bestätigt...", actDesc: "Ihr Zugang wird automatisch freigeschaltet. Dies dauert nur wenige Sekunden.",
      okTitle: "Fertig — Zugang freigeschaltet!", okDescAuto: "Optionen werden aktualisiert...", okDescManual: "Ihr Zugang ist jetzt aktiv. Klicken Sie auf Weiter, um Ihre Exporte fortzusetzen.",
      payCancelled: "Die Zahlung wurde abgebrochen oder nicht abgeschlossen. Sie können es jederzeit ohne doppelte Belastung erneut versuchen.",
      payStillPending: "Ihre Zahlung wird noch verarbeitet. Klicken Sie in wenigen Sekunden auf «Erneut prüfen» oder laden Sie die Seite neu.",
      retryVerifyBtn: "Freischaltung erneut prüfen",
      profBadge: "Offizielle Proforma-PDF", profTitle: "Proforma-Angebot für Lehrstuhl / Einkauf laden",
      profDesc: "Erstellen Sie ein formelles A4-Angebot als PDF mit Referenznummer, USt-IdNr., DSGVO-Datenschutzklausel (0 Byte Upload) und 14 Tagen Garantie.",
      profOrgLbl: "Universität, Klinik, Institut oder Unternehmen", profOrgPh: "z. B. Universitätsklinikum / Institut",
      profTaxLbl: "USt-IdNr. / Steuernummer", profTaxPh: "z. B. DE123456789",
      profCtyLbl: "Land", profCtyPh: "z. B. Deutschland, Österreich, Schweiz",
      profBtn: "Proforma-PDF herunterladen", profGen: "PDF wird erstellt...",
      pdfSub: "Open-Science Biostatistik & Publikationsgrafiken - somosbivec.com",
      pdfQuoteNo: "PROFORMA NR. ", pdfDate: "Datum: ", pdfValid: "Gültigkeit: 30 Tage",
      pdfClient: "Kunde / Institution:", pdfTax: "USt-IdNr. / Tax ID:", pdfCountry: "Land:",
      pdfConcept: "Leistung", pdfQty: "Menge", pdfTotalCol: "Gesamt (USD)", pdfGrandTotal: "GESAMTBETRAG: USD ",
      pdfDefOrg: "Anfragende Institution", pdfDefTax: "Nach Bedarf", pdfDefCty: "Deutschland / DACH",
      pdfDescSuffix: " - Zugang auf somosbivec.com, bearbeitbare Word-Dokumente (.docx), 600-DPI-Grafiken, R/Python-Skripte und 14 Tage Geld-zurück-Garantie.",
      pdfPriv: "DSGVO-Datenschutz by Design: BIVEC Open Lab verarbeitet alle Daten 100 % lokal im Browser ohne Upload personenbezogener Daten (100 % lokale Verarbeitung im Browser, 0 Bytes Upload).",
      pdfPayPrefix: "Zahlungs- und Aktivierungshinweise: ",
      pdfPayNote: "Institutionelles Referenzangebot. Online-Zahlung in USD via Creem (Karte, Google Pay, Apple Pay oder Alipay) unter https://somosbivec.com/en/plans/ oder direkte Aktivierung über lab@somosbivec.com mit Code {CODE}. 14 Tage Geld-zurück-Garantie."
    }
  };

  function getPwT() {
    return PW_UI_MAP[getPwLang()] || PW_UI_MAP.es;
  }

  function stripCheckoutParamsFromUrl() {
    try {
      const u = new URL(global.location.href);
      ["paid", "status", "checkout_status", "tx_id", "payment_id", "checkout_id", "order_id", "customer_id", "subscription_id", "product_id", "request_id", "signature"].forEach(k => u.searchParams.delete(k));
      const cleanUrl = u.pathname + (u.search ? u.search : "") + (u.hash || "");
      history.replaceState(null, "", cleanUrl);
    } catch (e) {}
  }

  function render() { pinta(); ponPrecios(document.getElementById("bivecPaywallCard")); }
  function pinta() {
    if (!_ctx) return;
    const card = document.getElementById("bivecPaywallCard");
    if (!card) return;
    const _pwLang = getPwLang();
    const pwT = getPwT();

    if (_ctx.view === "pro_active") {
      const pa = {
        pt: { badge: "Pro ativo", title: "Seu espaço tem o BIVEC Pro ativo", defSpace: "Meu espaço", b1: "Relatórios Word e PDF ilimitados com sua marca e CRP", b2: "Seu logotipo salvo em todos os seus relatórios (sem marca BIVEC)", b3: "Pacotes editoriais 600 DPI e espaços separados por projeto", foot: "Precisa de recibo ou ajuda? Escreva para lab@somosbivec.com" },
        en: { badge: "Pro active", title: "Your workspace has BIVEC Pro active", defSpace: "My workspace", b1: "Unlimited 600 DPI Publication Kits across all Studio modules", b2: "Custom lab or clinic branding on reports (no BIVEC watermark)", b3: "Separate workspaces per project, study, or client", foot: "Need your receipt or help? Email lab@somosbivec.com" },
        fr: { badge: "Pro actif", title: "Votre espace dispose de BIVEC Pro actif", defSpace: "Mon espace", b1: "Packs Publication 600 DPI illimités sur tous les modules Studio", b2: "Votre logo sur tous vos rapports (sans marque BIVEC)", b3: "Espaces dédiés par projet, laboratoire ou clinique", foot: "Besoin de votre reçu ou d'aide ? lab@somosbivec.com" },
        de: { badge: "Pro aktiv", title: "Ihr Arbeitsbereich hat BIVEC Pro aktiv", defSpace: "Mein Bereich", b1: "Unbegrenzte 600-DPI-Publikationspakete in allen Studio-Modulen", b2: "Eigenes Logo auf allen Berichten (ohne BIVEC-Wasserzeichen)", b3: "Getrennte Arbeitsbereiche pro Projekt oder Klinik", foot: "Quittung oder Hilfe? lab@somosbivec.com" },
        es: { badge: "Pro activo", title: "Tu espacio tiene BIVEC Pro activo", defSpace: "Mi espacio", b1: "Hasta 2.000 personas por grupo en estudios ilimitados", b2: "Tu logo guardado en todos tus PDFs (sin marca BIVEC)", b3: "2 tests seguidos, descargas .zip completas y espacios separados", foot: "¿Necesitas tu recibo o ayuda? Escríbenos a lab@somosbivec.com" }
      }[_pwLang] || { badge: "Pro activo", title: "Tu espacio tiene BIVEC Pro activo", defSpace: "Mi espacio", b1: "Hasta 2.000 personas por grupo en estudios ilimitados", b2: "Tu logo guardado en todos tus PDFs (sin marca BIVEC)", b3: "2 tests seguidos, descargas .zip completas y espacios separados", foot: "¿Necesitas tu recibo o ayuda? Escríbenos a lab@somosbivec.com" };
      card.innerHTML = `
        <div class="bpw-top">
          <span class="bpw-badge" style="background:#ECFDF5;color:#0F766E;">${SVG_CHECK} ${esc(pa.badge)}</span>
          <button type="button" class="bpw-x" onclick="BivecPaywall.close()" aria-label="${esc(pwT.close)}">${SVG_CLOSE}</button>
        </div>
        <h3 id="bpwTitle" class="bpw-h">${esc(pa.title)}</h3>
        <div class="bpw-target"><span>${esc(pwT.lblSpace)}</span><strong>${esc(_ctx.workspaceName || pa.defSpace)}</strong></div>
        <ul class="bpw-list">
          <li>${SVG_CHECK}<span>${esc(pa.b1)}</span></li>
          <li>${SVG_CHECK}<span>${esc(pa.b2)}</span></li>
          <li>${SVG_CHECK}<span>${esc(pa.b3)}</span></li>
        </ul>
        <button type="button" class="bpw-btn bpw-btn-primary" onclick="BivecPaywall.close()">${esc(pwT.continueBtn)}</button>
        <div class="bpw-trust">${esc(pa.foot)}</div>
      `;
      return;
    }

    if (_ctx.view === "activating") {
      card.innerHTML = `
        <div class="bpw-ok">
          <div class="bpw-ok-ic">${SVG_CHECK}</div>
          <h3 id="bpwTitle" class="bpw-h">${esc(pwT.actTitle)}</h3>
          <p style="font-size:0.8125rem;color:#475569;margin:.3rem 0 0;">${esc(pwT.actDesc)}</p>
        </div>
      `;
      return;
    }

    if (_ctx.view === "unlocked") {
      const hasCb = typeof _ctx.onUnlocked === "function";
      card.innerHTML = `
        <div class="bpw-ok">
          <div class="bpw-ok-ic">${SVG_CHECK}</div>
          <h3 id="bpwTitle" class="bpw-h">${esc(pwT.okTitle)}</h3>
          <p style="font-size:0.8125rem;color:#475569;margin:.3rem 0 .85rem;">${esc(hasCb ? pwT.okDescAuto : pwT.okDescManual)}</p>
          ${hasCb ? "" : `<button type="button" class="bpw-btn bpw-btn-primary" onclick="BivecPaywall.close(true)">${esc(pwT.continueBtn)}</button>`}
        </div>
      `;
      return;
    }

    if (_ctx.view === "request_sent") {
      const rq = REQ_X[getPwLang()];
      if (rq) {
        card.innerHTML = `<div class="bpw-ok"><div class="bpw-ok-ic">${SVG_CHECK}</div><h3 id="bpwTitle" class="bpw-h">${esc(rq[0])}</h3><p style="font-size:0.8125rem;color:#334155;margin:.35rem 0 .75rem;line-height:1.5;">${esc(rq[1])} <strong>${esc(_ctx.requestCode || "")}</strong>.<br>${esc(rq[2])} <strong>${esc(_ctx.reqEmail || "")}</strong>. ${esc(rq[3])}</p><a class="bpw-btn bpw-btn-ghost" style="margin-bottom:.45rem;text-decoration:none;" href="mailto:lab@somosbivec.com?subject=${encodeURIComponent("BIVEC · " + (_ctx.requestCode || ""))}">${esc(rq[4])}</a><button type="button" class="bpw-btn bpw-btn-primary" onclick="BivecPaywall.close()">${esc(pwT.continueBtn)}</button></div>`;
        return;
      }
      card.innerHTML = `
        <div class="bpw-ok">
          <div class="bpw-ok-ic">${SVG_CHECK}</div>
          <h3 id="bpwTitle" class="bpw-h">Solicitud registrada</h3>
          <p style="font-size:0.8125rem;color:#334155;margin:.35rem 0 .75rem;line-height:1.5;">
            Código de seguimiento: <strong>${esc(_ctx.requestCode || "")}</strong>.<br>
            Recibimos tu solicitud para <strong>${esc(_ctx.reqEmail || "")}</strong>. Te responderemos desde <strong>lab@somosbivec.com</strong> en menos de 24 h hábiles con las instrucciones de pago y activación.
          </p>
          <a class="bpw-btn bpw-btn-ghost" style="margin-bottom:.45rem;text-decoration:none;" href="mailto:lab@somosbivec.com?subject=${encodeURIComponent("Activación BIVEC · " + (_ctx.requestCode || ""))}">Escribir ahora a lab@somosbivec.com ↗</a>
          <button type="button" class="bpw-btn bpw-btn-primary" onclick="BivecPaywall.close()">${esc(pwT.continueBtn)}</button>
        </div>
      `;
      return;
    }

    if (_ctx.view === "proforma_form") {
      const specP = planSpec(_ctx.activePlan);
      const defaultPrice = String(_ctx.activePlan === "pro_annual" ? PRECIOS.anual : _ctx.activePlan === "report_pass" ? PRECIOS.informe : PRECIOS.grupo);
      _ctx._profPrice = defaultPrice;
      _ctx._profDesc = _ctx.activePlan === "pro_annual"
        ? (pwT.proTab + " (" + pwT.proSub + ")")
        : (specP.title + " (" + pwT.passSub + ")");
      card.innerHTML = `
        <div class="bpw-top">
          <span class="bpw-badge">${SVG_CHECK} ${esc(pwT.profBadge)}</span>
          <button type="button" class="bpw-x" onclick="BivecPaywall.close()" aria-label="${esc(pwT.close)}">${SVG_CLOSE}</button>
        </div>
        <h3 id="bpwTitle" class="bpw-h">${esc(pwT.profTitle)}</h3>
        <p style="font-size:0.8125rem;color:#475569;margin:0 0 .8rem;line-height:1.45;">
          ${esc(pwT.profDesc)}
        </p>
        ${_ctx.error ? `<div class="bpw-err">${esc(_ctx.error)}</div>` : ""}
        <form onsubmit="event.preventDefault();BivecPaywall._submitProformaPdf()">
          <div class="bpw-field">
            <label for="bpwProfOrg">${esc(pwT.profOrgLbl)}</label>
            <input id="bpwProfOrg" type="text" maxlength="110" autocomplete="organization" placeholder="${esc(pwT.profOrgPh)}" value="${esc(_ctx.profOrg || _ctx.reqOrg || _ctx.workspaceName || _ctx.studyTitle || "")}">
          </div>
          <div class="bpw-field">
            <label for="bpwProfTax">${esc(pwT.profTaxLbl)}</label>
            <input id="bpwProfTax" type="text" maxlength="40" placeholder="${esc(pwT.profTaxPh)}" value="${esc(_ctx.profTax || "")}">
          </div>
          <div class="bpw-field">
            <label for="bpwProfCountry">${esc(pwT.profCtyLbl)}</label>
            <input id="bpwProfCountry" type="text" maxlength="50" autocomplete="country-name" placeholder="${esc(pwT.profCtyPh)}" value="${esc(_ctx.profCountry || "")}">
          </div>
          <button type="submit" class="bpw-btn bpw-btn-primary" id="bpwProfBtn">${esc(pwT.profBtn)} (USD ${esc(defaultPrice)}) ↓</button>
          <button type="button" class="bpw-btn bpw-btn-ghost" onclick="BivecPaywall._backToOffer()">${esc(pwT.backPlan)}</button>
        </form>
      `;
      return;
    }

    if (_ctx.view === "request_form") {
      const studioScopeReq = {
        en: "BIVEC Studio · all 8 modules",
        pt: "BIVEC Studio · os 8 módulos",
        fr: "BIVEC Studio · les 8 modules",
        de: "BIVEC Studio · alle 8 Module",
        es: "BIVEC Studio · los 8 módulos"
      }[getPwLang()] || "BIVEC Studio · los 8 módulos";
      const targetTxt = _ctx.trigger === "studio_manuscript_pass"
        ? `${studioScopeReq} (${planSpec("study_pass").price})`
        : _ctx.activePlan === "report_pass" ? `${(REQ_X[getPwLang()] || [])[5] || "Este informe"} ($${PRECIOS.informe} USD)` : _ctx.activePlan === "study_pass"
        ? `${pwT.passTab} (${pwT.passSub})`
        : `${pwT.proTab} (${pwT.proSub})`;
      card.innerHTML = `
        <div class="bpw-top">
          <span class="bpw-badge">${SVG_LOCK} ${esc(pwT.reqBadge)}</span>
          <button type="button" class="bpw-x" onclick="BivecPaywall.close()" aria-label="${esc(pwT.close)}">${SVG_CLOSE}</button>
        </div>
        <h3 id="bpwTitle" class="bpw-h">${esc(pwT.reqTitle)} ${esc(targetTxt)}</h3>
        <p style="font-size:0.8125rem;color:#475569;margin:0 0 .8rem;line-height:1.45;">
          ${pwT.reqDesc}
        </p>
        ${_ctx.error ? `<div class="bpw-err">${esc(_ctx.error)}</div>` : ""}
        <form onsubmit="event.preventDefault();BivecPaywall._submitManualRequest()">
          <div class="bpw-field">
            <label for="bpwReqEmail">${esc(pwT.reqEmailLbl)}</label>
            <input id="bpwReqEmail" type="email" autocomplete="email" placeholder="${esc(pwT.reqEmailPh)}" value="${esc(_ctx.reqEmail || _ctx.userEmail || "")}">
          </div>
          <div class="bpw-field">
            <label for="bpwReqOrg">${esc(pwT.reqOrgLbl)}</label>
            <input id="bpwReqOrg" type="text" autocomplete="organization" placeholder="${esc(pwT.reqOrgPh)}" value="${esc(_ctx.reqOrg || (_ctx.activePlan === "report_pass" ? "" : _ctx.workspaceName || _ctx.studyTitle) || "")}">
          </div>
          <button type="submit" class="bpw-btn bpw-btn-primary" id="bpwReqBtn">${esc(pwT.reqBtn)}</button>
          ${_ctx.activePlan === "report_pass" ? "" : `<button type="button" class="bpw-btn bpw-btn-ghost" onclick="BivecPaywall._openProformaForm()">${esc(pwT.reqProforma)}</button>`}
          <button type="button" class="bpw-btn bpw-btn-ghost" onclick="BivecPaywall._backToOffer()">${esc(pwT.back)}</button>
        </form>
      `;
      return;
    }

    if (_ctx.view === "guest_auth") {
      const isPassAuth = _ctx.activePlan === "study_pass";
      const mode = _ctx.authMode === "login" ? "login" : "register";
      card.innerHTML = `
        <div class="bpw-top">
          <span class="bpw-badge">${SVG_LOCK} ${esc(pwT.authBadge)}</span>
          <button type="button" class="bpw-x" onclick="BivecPaywall.close()" aria-label="${esc(pwT.close)}">${SVG_CLOSE}</button>
        </div>
        <div class="bpw-tabs" role="tablist" aria-label="${esc(pwT.choosePlan)}">
          <button type="button" role="tab" aria-selected="${mode === "register" ? "true" : "false"}" class="bpw-tab ${mode === "register" ? "active" : ""}" onclick="BivecPaywall._setAuthMode('register')">
            <span>${esc(pwT.authNew)}</span><small>${esc(pwT.authNewSub)}</small>
          </button>
          <button type="button" role="tab" aria-selected="${mode === "login" ? "true" : "false"}" class="bpw-tab ${mode === "login" ? "active" : ""}" onclick="BivecPaywall._setAuthMode('login')">
            <span>${esc(pwT.authHas)}</span><small>${esc(pwT.authHasSub)}</small>
          </button>
        </div>
        <h3 id="bpwTitle" class="bpw-h">${esc(_ctx.activePlan === "report_pass" ? (mode === "register" ? av().reg : av().log) : mode === "register"
          ? (isPassAuth ? pwT.authRegPass : pwT.authRegPro)
          : (isPassAuth ? pwT.authLogPass : pwT.authLogPro))}</h3>
        <p style="font-size:0.8125rem;color:#475569;margin:0 0 .75rem;line-height:1.45;">
          ${esc(_ctx.activePlan === "report_pass" ? av().desc(PRECIOS.informe) : isPassAuth ? pwT.authDescPass : pwT.authDescPro)}
        </p>
        ${_ctx.error ? `<div class="bpw-err">${esc(_ctx.error)}</div>` : ""}
        <div id="bpwGoogleWrap" style="margin:0 0 .65rem;">
          <div id="bpwGoogleSlot" style="min-height:44px;display:flex;justify-content:center;align-items:center;"></div>
          <div id="bpwGoogleStatus" style="min-height:16px;font-size:0.8125rem;color:#475569;text-align:center;margin-top:3px;" aria-live="polite"></div>
          <div style="display:flex;align-items:center;gap:10px;margin:.55rem 0 .2rem;color:#64748B;font-size:0.8125rem;">
            <span style="flex:1;height:1px;background:#E2E8F0;"></span>
            <span>${esc(_pwLang === "en" ? "or with email" : _pwLang === "pt" ? "ou com e-mail" : _pwLang === "fr" ? "ou par e-mail" : _pwLang === "de" ? "oder mit E-Mail" : "o con correo electrónico")}</span>
            <span style="flex:1;height:1px;background:#E2E8F0;"></span>
          </div>
        </div>
        <form onsubmit="event.preventDefault();BivecPaywall._submitGuestAuth()">
          ${mode === "register" ? `
          <div class="bpw-field">
            <label for="bpwAuthName">${esc(pwT.authNameLbl)}</label>
            <input id="bpwAuthName" type="text" maxlength="80" autocomplete="name" placeholder="${esc(pwT.authNamePh)}" value="${esc(_ctx.authName || "")}">
          </div>` : ""}
          <div class="bpw-field">
            <label for="bpwAuthEmail">${esc(pwT.reqEmailLbl)}</label>
            <input id="bpwAuthEmail" type="email" autocomplete="email" placeholder="${esc(pwT.reqEmailPh)}" value="${esc(_ctx.authEmail || "")}">
          </div>
          <div class="bpw-field">
            <label for="bpwAuthPw">${esc(pwT.authPwLbl)}</label>
            <input id="bpwAuthPw" type="password" autocomplete="${mode === "register" ? "new-password" : "current-password"}" placeholder="••••••••">
          </div>
          <button type="submit" class="bpw-btn bpw-btn-primary" id="bpwAuthBtn">${esc(mode === "register" ? pwT.authRegBtn : pwT.authLogBtn)}</button>
          ${mode === "login" ? `<div class="bpw-switch"><a class="bpw-link" href="${esc((global.BivecI18n && global.BivecI18n.forgotUrl) ? global.BivecI18n.forgotUrl(getPwLang()) : ({ en: "/en/account/#forgot", pt: "/pt/conta/#forgot", fr: "/fr/compte/#forgot" }[getPwLang()] || "/app/#forgot"))}" target="_blank" rel="noopener noreferrer">${esc(pwT.authForgot)}</a></div>` : ""}
          <button type="button" class="bpw-btn bpw-btn-ghost" onclick="BivecPaywall._backToOffer()">${esc(pwT.back)}</button>
        </form>
      `;
      _mountPaywallGoogle();
      return;
    }

    // Default: contextual offer view
    const spec = planSpec(_ctx.activePlan);
    const isStudioSingle = _ctx.trigger === "studio_manuscript_pass";
    const studioAll8 = {
      en: "BIVEC Studio · all 8 modules",
      pt: "BIVEC Studio · os 8 módulos",
      fr: "BIVEC Studio · les 8 modules",
      de: "BIVEC Studio · alle 8 Module",
      es: "BIVEC Studio · los 8 módulos"
    }[getPwLang()] || "BIVEC Studio · los 8 módulos";
    const hasStudyTarget = _ctx.activePlan === "study_pass" && _ctx.studyCode;
    const isLocalPrl = /^(peru_sunafil_b2b|colombia_pve_b2b|chile_cealsm_b2b|espana_fpsico_b2b|brasil_nr1_b2b|meta_pub_kit|biblio_pub_kit|sociogram_dossier_kit|studio_manuscript_pass)$/.test(_ctx.trigger || "");
    const targetLabel = hasStudyTarget ? pwT.lblGroup : (isLocalPrl ? pwT.lblKit : (_ctx.activePlan === "study_pass" ? pwT.lblApply : pwT.lblSpace));
    const targetValue = hasStudyTarget
      ? (_ctx.studyTitle || _ctx.studyCode)
      : (isStudioSingle
          ? studioAll8
          : (isLocalPrl
              ? (_ctx.studyTitle || spec.title)
              : (_ctx.activePlan === "study_pass"
                  ? (_ctx.workspaceName || "BIVEC")
                  : (_ctx.workspaceName || "BIVEC"))));

    const sampleBtnHtml = (_ctx.trigger === "study_zip" && _ctx.activePlan === "study_pass" && typeof _ctx.onSampleZip === "function" && Number(_ctx.totalN || 0) > 5)
      ? `<button type="button" class="bpw-btn bpw-btn-ghost" onclick="BivecPaywall._runSampleZip()">${esc(av().muestra5)}</button>`
      : "";

    const planTabsHtml = (_ctx.lockPlan || isStudioSingle) ? "" : `
      <div class="bpw-tabs${_ctx.trigger === "report_edit" ? " tres" : ""}" role="tablist" aria-label="${esc(pwT.choosePlan)}">
        ${_ctx.trigger === "report_edit" ? `<button type="button" role="tab" aria-selected="${_ctx.activePlan === "report_pass"}" class="bpw-tab ${_ctx.activePlan === "report_pass" ? "active" : ""}" onclick="BivecPaywall._switchPlan('report_pass')"><span>${esc((REQ_X[getPwLang()] || [])[5] || "Este informe")}</span><small>$${PRECIOS.informe} USD</small></button>` : ""}
        <button type="button" role="tab" aria-selected="${_ctx.activePlan === "study_pass" ? "true" : "false"}" class="bpw-tab ${_ctx.activePlan === "study_pass" ? "active" : ""}" onclick="BivecPaywall._switchPlan('study_pass')">
          <span>${esc(pwT.passTab)}</span><small>${esc(_ctx.trigger === "report_edit" ? String(pwT.passSub).replace(/(USD).*$/, "$1") : pwT.passSub)}</small>
        </button>
        <button type="button" role="tab" aria-selected="${_ctx.activePlan === "pro_annual" ? "true" : "false"}" class="bpw-tab ${_ctx.activePlan === "pro_annual" ? "active" : ""}" onclick="BivecPaywall._switchPlan('pro_annual')">
          <span>${esc(pwT.proTab)}</span><small>${esc(pwT.proSub)}</small>
        </button>
      </div>`;

    const switchFootHtml = (_ctx.lockPlan && !isStudioSingle && spec.switchTo)
      ? `<div class="bpw-switch"><button type="button" class="bpw-link" onclick="BivecPaywall._switchPlan('${esc(spec.switchTo)}')">${esc(spec.switchLabel)}</button></div>`
      : "";

    const trustLine = _ctx.activePlan === "report_pass" ? av().noAcctTrust : (_ctx.activePlan !== "pro_annual" ? pwT.trustPass : pwT.trustPro);

    card.innerHTML = `
      <div class="bpw-top">
        <span class="bpw-badge">${SVG_LOCK} ${esc(spec.badge)}</span>
        <button type="button" class="bpw-x" onclick="BivecPaywall.close()" aria-label="${esc(pwT.close)}">${SVG_CLOSE}</button>
      </div>
      ${planTabsHtml}
      <h3 id="bpwTitle" class="bpw-h">${esc(spec.title)}</h3>
      <div class="bpw-price-row">
        <span class="bpw-price">${esc(spec.price)}</span>
        <span class="bpw-term">${esc(spec.term)}</span>
      </div>
      ${_ctx.activePlan === "report_pass" ? "" : `<div class="bpw-target"><span>${esc(targetLabel)}</span><strong>${esc(targetValue)}</strong></div>`}
      ${_ctx.error ? `<div class="bpw-err">${esc(_ctx.error)}</div>` : ""}
      ${_ctx.pendingPollRetry ? `<button type="button" class="bpw-btn bpw-btn-ghost" style="margin-bottom:.55rem;" onclick="BivecPaywall._retryPollActivation()">${esc(pwT.retryVerifyBtn)}</button>` : ""}
      <ul class="bpw-list">
        ${spec.bullets.map(b => `<li>${SVG_CHECK}<span>${esc(b)}</span></li>`).join("")}
      </ul>
      <button type="button" class="bpw-btn bpw-btn-primary" id="bpwPayBtn" onclick="BivecPaywall._startCheckout()">${esc(spec.cta)}</button>
      ${sampleBtnHtml}
      ${(_ctx.activePlan === "report_pass" || isStudioSingle) ? "" : `<div class="bpw-switch"><button type="button" class="bpw-link" onclick="BivecPaywall._openProformaForm()">${esc(pwT.proformaLink)}</button></div>`}
      ${switchFootHtml}
      <div class="bpw-trust">${esc(trustLine)}</div>
    `;
  }

  function buildReturnUrl(hrefStr) {
    const u = new URL(hrefStr || global.location.href);
    ["status", "checkout_status", "tx_id", "payment_id", "checkout_id"].forEach(k => u.searchParams.delete(k));
    u.searchParams.set("paid", "1");
    return u.toString();
  }

  async function _startCheckout() {
    if (!_ctx || _ctx.busy) return;
    _ctx.error = "";
    mide("toca");
    const btn = document.getElementById("bpwPayBtn");
    if (btn) { btn.disabled = true; btn.textContent = av().prep; }
    _ctx.busy = true;

    try {
      const cfg = await getBillingConfig(false);
      if (!cfg?.enabled || (_ctx.activePlan === "report_pass" && !(cfg.prices && cfg.prices.report_pass))) {
        _ctx.busy = false;
        _ctx.view = "request_form";
        render();
        return;
      }

      // Report pass ($3/$5) allows direct guest checkout (zero forced password step); Pro Annual and workspace study credits require an account.
      const needsSession = _ctx.activePlan === "pro_annual" || (_ctx.activePlan === "study_pass" && !_ctx.studyCode);
      if (needsSession && !getSessionToken()) {
        _ctx.busy = false;
        _ctx.authMode = _ctx.authMode || "register";
        _ctx.view = "guest_auth";
        render();
        return;
      }

      const token = needsSession ? getSessionToken() : getActiveAuthToken();
      const returnUrl = buildReturnUrl(global.location.href);
      const resp = await fetch(`${API_BASE}/api/billing/checkout-context`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          plan: _ctx.activePlan,
          lang: getPwLang(),
          study_code: _ctx.studyCode || "",
          workspace_id: _ctx.workspaceId || "",
          trigger: _ctx.trigger || "unknown",
          return_url: returnUrl
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 401 && data.require_auth) {
        _ctx.busy = false;
        _ctx.authMode = _ctx.authMode || "register";
        _ctx.view = "guest_auth";
        render();
        return;
      }
      if (!resp.ok) throw new Error(data.error || av().noPago);

      if (data.already_active) {
        _ctx.busy = false;
        await handleUnlockSuccess(data);
        return;
      }

      _ctx.isStudyCredit = _ctx.activePlan === "study_pass" && (data.custom_data?.target_scope === "study_credit" || !_ctx.studyCode);

      // Multi-gateway redirect mode (Dodo Payments, Creem.io, PayPal Checkout, Paddle, or hosted Payment Links)
      const hostedUrl = data.checkout_url || data.payment_url || (cfg.checkout_mode === "redirect" && cfg.payment_links && cfg.payment_links[_ctx.activePlan]);
      const isAllowedCheckoutHost = (raw) => {
        try {
          const u = new URL(String(raw || "").trim());
          if (u.protocol !== "https:") return false;
          return /(^|\.)(paddle\.com|dodopayments\.com|creem\.io|paypal\.com|stripe\.com|somosbivec\.com)$/i.test(u.hostname);
        } catch { return false; }
      };
      if (hostedUrl && isAllowedCheckoutHost(hostedUrl)) {
        try {
          sessionStorage.setItem("bivec:pending_checkout", JSON.stringify({
            plan: _ctx.activePlan,
            trigger: _ctx.trigger,
            source: _ctx.source || "",
            studyCode: _ctx.studyCode || "",
            workspaceId: _ctx.workspaceId || "",
            isStudyCredit: Boolean(_ctx.isStudyCredit),
            sessionId: data.session_id || "",
            ts: Date.now()
          }));
        } catch (e) {}
        global.location.href = String(hostedUrl).trim();
        return;
      }

      // Legacy / optional Paddle.js overlay mode
      if (cfg.provider === "paddle" && cfg.client_token) {
        const Paddle = await loadPaddleJs();
        if (_paddleInitializedToken !== cfg.client_token) {
          if (cfg.environment === "sandbox" && Paddle.Environment) {
            Paddle.Environment.set("sandbox");
          }
          Paddle.Initialize({
            token: cfg.client_token,
            eventCallback: function (ev) {
              if (!ev) return;
              if (ev.name === "checkout.loaded") {
                document.getElementById("bivecPaywallModal")?.classList.add("bpw-behind");
              } else if (ev.name === "checkout.closed") {
                document.getElementById("bivecPaywallModal")?.classList.remove("bpw-behind");
                if (_ctx && _ctx.view !== "activating" && _ctx.view !== "unlocked") {
                  _ctx.busy = false;
                  render();
                }
              } else if (ev.name === "checkout.completed") {
                document.getElementById("bivecPaywallModal")?.classList.remove("bpw-behind");
                if (!_ctx) return;
                const txId = ev?.data?.transaction_id || "";
                _ctx.view = "activating";
                _ctx.busy = true;
                render();
                pollActivation(txId, Boolean(_ctx.isStudyCredit));
              }
            }
          });
          _paddleInitializedToken = cfg.client_token;
        }

        const paddleOpts = {
          items: [{ priceId: data.price_id, quantity: 1 }],
          customData: data.custom_data,
          settings: {
            displayMode: "overlay",
            theme: "light",
            locale: getPwLang(),
            allowLogout: false
          }
        };
        if (data.customer && (data.customer.id || data.customer.email)) {
          paddleOpts.customer = data.customer;
        }
        Paddle.Checkout.open(paddleOpts);
        return;
      }

      // Fallback if provider config is incomplete
      _ctx.busy = false;
      _ctx.view = "request_form";
      render();
    } catch (err) {
      _ctx.busy = false;
      _ctx.error = err?.message || av().noAbrir;
      render();
    }
  }

  async function pollActivation(txId, isCredit) {
    const delays = [0, 800, 1500, 2500, 4000, 6000, 8000];
    const isReportPass = _ctx?.activePlan === "report_pass";
    const needsSession = _ctx?.activePlan === "pro_annual" || (_ctx?.activePlan === "study_pass" && !_ctx?.studyCode);
    const token = needsSession ? getSessionToken() : getActiveAuthToken();
    for (let i = 0; i < delays.length; i++) {
      if (delays[i] > 0) await new Promise(r => setTimeout(r, delays[i]));
      try {
        const qs = new URLSearchParams();
        if (txId) qs.set("tx_id", txId);
        if (isReportPass) qs.set("plan", "report_pass");
        if (_ctx?.studyCode && _ctx.activePlan === "study_pass") qs.set("study_code", _ctx.studyCode);
        else if (_ctx?.workspaceId && !isReportPass) qs.set("workspace_id", _ctx.workspaceId);
        if (isCredit && !isReportPass) qs.set("credit", "1");
        if (i >= 3 || isReportPass) qs.set("verify", "1");
        const r = await fetch(`${API_BASE}/api/billing/status?${qs.toString()}`, {
          headers: token ? { "Authorization": `Bearer ${token}` } : {},
          cache: "no-store"
        });
        const d = await r.json().catch(() => ({}));
        if (d.activated) {
          await handleUnlockSuccess(d);
          return;
        }
      } catch (e) {}
    }
    if (_ctx) {
      _ctx.busy = false;
      _ctx.view = "offer";
      _ctx.pendingPollRetry = { txId: txId || "", isCredit: Boolean(isCredit) };
      _ctx.error = getPwT().payStillPending;
      render();
    }
  }

  function _retryPollActivation() {
    if (!_ctx || _ctx.busy || !_ctx.pendingPollRetry) return;
    const info = _ctx.pendingPollRetry;
    _ctx.error = "";
    _ctx.view = "activating";
    _ctx.busy = true;
    render();
    pollActivation(info.txId, info.isCredit);
  }

  async function handleUnlockSuccess(res) {
    if (!_ctx) return;
    _ctx.view = "unlocked";
    _ctx.busy = false;
    _ctx.pendingPollRetry = null;
    stripCheckoutParamsFromUrl();
    render();
    try {
      sessionStorage.removeItem("bivec:me_cache_v1");
      sessionStorage.removeItem("bivec:pending_checkout");
      if (res && res.activated && (res.plan === "report_pass" || _ctx.activePlan === "report_pass")) {
        let pendingKb = "";
        try {
          const pr = JSON.parse(sessionStorage.getItem("bivec:pending_report_pass") || "null");
          if (pr && pr.kb) pendingKb = String(pr.kb);
        } catch (e2) {}
        const grants = JSON.parse(localStorage.getItem("bivec:report_pass_grants") || "[]");
        const arr = Array.isArray(grants) ? grants.filter(g => g && Date.now() - Number(g.ts || 0) < 30 * 86400000) : [];
        arr.unshift({ kb: pendingKb || "*", checkout_id: String(res.checkout_id || ""), ts: Date.now() });
        localStorage.setItem("bivec:report_pass_grants", JSON.stringify(arr.slice(0, 25)));
      }
      if (res && (res.workspace_plan === "pro" || res.entitlements?.workspace_pro)) {
        const rd = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}");
        rd.plan = "pro";
        localStorage.setItem("bivec:report_defaults", JSON.stringify(rd));
      }
      localStorage.setItem("bivec:billing_sync", JSON.stringify({
        ts: Date.now(),
        plan: res?.plan || _ctx.activePlan || null,
        studyCode: _ctx.studyCode || null,
        workspaceId: _ctx.workspaceId || null,
        trigger: _ctx.trigger || null
      }));
    } catch (e) {}
    try {
      global.dispatchEvent(new CustomEvent("bivec:entitlement-unlocked", { detail: res }));
    } catch (e) {}
    const cb = _ctx.onUnlocked;
    const retSrc = _ctx.fromCheckoutReturn ? (_ctx.source || "") : "";
    const retCode = _ctx.studyCode || "";
    const retPath = (global.location && global.location.pathname) || "";
    if (typeof cb === "function") {
      setTimeout(async () => {
        close(true);
        try { await cb(res); } catch (e) { console.warn("[BIVEC Paywall] onUnlocked callback error:", e); }
      }, 850);
    } else if (_ctx.fromCheckoutReturn && (/^planes_/.test(retSrc) || /^\/(instituciones|planes|en\/plans|pt\/planos|fr\/tarifs)\/?$/i.test(retPath))) {
      const dest = retPath.startsWith("/en/") ? "/en/account/"
        : retPath.startsWith("/pt/") ? "/pt/conta/"
        : retPath.startsWith("/fr/") ? "/fr/compte/"
        : (retCode ? `/app/?unlocked=1&estudio=${encodeURIComponent(retCode)}`
        : _ctx.trigger === "mdt58_b2b" ? "/app/?nueva=group&inst=mdt58&unlocked=1"
        : _ctx.trigger === "nom035_b2b" ? "/app/?nueva=group&inst=nom035&unlocked=1"
        : ({ peru_sunafil_b2b: "/riesgo-psicosocial-peru/", colombia_pve_b2b: "/riesgo-psicosocial-colombia/", chile_cealsm_b2b: "/riesgo-psicosocial-chile/", espana_fpsico_b2b: "/riesgo-psicosocial-espana/" })[_ctx.trigger] || "/app/?nueva=group&unlocked=1");
      setTimeout(() => { close(true); global.location.href = dest; }, 1050);
    }
  }

  async function _submitManualRequest() {
    if (!_ctx || _ctx.busy) return;
    const email = (document.getElementById("bpwReqEmail")?.value || "").trim();
    const org = (document.getElementById("bpwReqOrg")?.value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      _ctx.error = av().correo;
      render(); return;
    }
    if (org.length < 2) {
      _ctx.error = av().nombre;
      render(); return;
    }
    _ctx.reqEmail = email;
    _ctx.reqOrg = org;
    _ctx.error = "";
    _ctx.busy = true;
    const btn = document.getElementById("bpwReqBtn");
    if (btn) { btn.disabled = true; btn.textContent = av().envia; }

    try {
      const token = getSessionToken();
      const r = await fetch(`${API_BASE}/api/institutional/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          org_name: org,
          org_type: "clinica",
          contact_name: org,
          contact_email: email,
          plan_tier: _ctx.activePlan !== "pro_annual" ? "evento_pro" : "institucional",
          estimated_n: _ctx.activePlan === "report_pass" ? 1 : _ctx.activePlan === "study_pass" ? 500 : 2000,
          study_code: _ctx.studyCode || undefined,
          notes: (_ctx.activePlan === "report_pass" ? `INFORME EDITABLE $${PRECIOS.informe}: ` : "") + `Solicitud inline desde ${_ctx.trigger || "app"} · ${getPwLang()} · ${global.location.pathname}`
        })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || av().noEnvio);
      _ctx.busy = false;
      _ctx.requestCode = d.request_code || (_ctx.activePlan === "pro_annual" ? "BIVEC-PRO" : _ctx.activePlan === "report_pass" ? "BIVEC-INF" : "BIVEC-PASE");
      mide("pide");
      _ctx.view = "request_sent";
      render();
    } catch (err) {
      _ctx.busy = false;
      _ctx.error = err?.message || av().errEnv;
      render();
    }
  }

  async function _submitGuestAuth() {
    if (!_ctx || _ctx.busy) return;
    const mode = _ctx.authMode === "login" ? "login" : "register";
    const name = (document.getElementById("bpwAuthName")?.value || "").trim();
    const email = (document.getElementById("bpwAuthEmail")?.value || "").trim();
    const pw = (document.getElementById("bpwAuthPw")?.value || "");
    if (mode === "register" && name.length < 2) {
      _ctx.error = av().nom2;
      _ctx.authEmail = email;
      render(); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || pw.length < 8) {
      _ctx.error = av().clave;
      _ctx.authName = name; _ctx.authEmail = email;
      render(); return;
    }
    _ctx.authName = name;
    _ctx.authEmail = email;
        _ctx.error = "";
    _ctx.busy = true;
    const btn = document.getElementById("bpwAuthBtn");
    if (btn) { btn.disabled = true; btn.textContent = mode === "register" ? av().creaCta : av().verif; }

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload = mode === "register" ? { name, email, password: pw } : { email, password: pw };
      let r = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      let d = await r.json().catch(() => ({}));
      if (mode === "register" && r.status === 409) {
        _ctx.busy = false;
        _ctx.authMode = "login";
        _ctx.error = av().yaCta;
        render();
        return;
      }
      if (r.status === 401) {
        throw new Error(av().badCred);
      }
      if (!r.ok || !d.token) throw new Error(d.error || av().noAuth);
      localStorage.setItem("bivec:session", d.token);
      if (d.active_workspace?.id || d.active_workspace_id) _ctx.workspaceId = d.active_workspace?.id || d.active_workspace_id;
      if (d.active_workspace?.name) _ctx.workspaceName = d.active_workspace.name;
      _ctx.userEmail = d.user?.email || email;
      
      if (_ctx.studyCode && _ctx.authToken && _ctx.authToken !== d.token) {
        await fetch(`${API_BASE}/api/studies/claim`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${d.token}` },
          body: JSON.stringify({ code: _ctx.studyCode, admin_key: _ctx.authToken })
        }).catch(() => {});
      }
      _ctx.authToken = d.token;
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      _ctx.busy = false;
      _ctx.view = "offer";
      await _startCheckout();
    } catch (err) {
      _ctx.busy = false;
      _ctx.error = err?.message || av().noAuth;
      render();
    }
  }

  let _bpwAuthScriptPromise = null;
  function _ensureBivecAuth() {
    if (global.BivecAuth) return Promise.resolve(global.BivecAuth);
    if (_bpwAuthScriptPromise) return _bpwAuthScriptPromise;
    _bpwAuthScriptPromise = new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = "/shared/bivec-auth.js?v=20261230v425";
      s.async = true;
      s.onload = function () { global.BivecAuth ? resolve(global.BivecAuth) : reject(new Error("Auth unavailable")); };
      s.onerror = function () { _bpwAuthScriptPromise = null; reject(new Error("Auth load error")); };
      document.head.appendChild(s);
    });
    return _bpwAuthScriptPromise;
  }

  async function _finishGoogleAuth(d, me) {
    if (!_ctx || !d || !d.token) return;
    _ctx.busy = true;
    try {
      const ws = (me && me.active_workspace) || d.active_workspace;
      if (ws?.id || d.active_workspace_id) _ctx.workspaceId = ws?.id || d.active_workspace_id;
      if (ws?.name) _ctx.workspaceName = ws.name;
      _ctx.userEmail = (me && me.user && me.user.email) || d.user?.email || _ctx.userEmail || "";
      if (_ctx.studyCode && _ctx.authToken && _ctx.authToken !== d.token) {
        await fetch(`${API_BASE}/api/studies/claim`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${d.token}` },
          body: JSON.stringify({ code: _ctx.studyCode, admin_key: _ctx.authToken })
        }).catch(() => {});
      }
      _ctx.authToken = d.token;
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      _ctx.busy = false;
      _ctx.view = "offer";
      await _startCheckout();
    } catch (err) {
      _ctx.busy = false;
      _ctx.error = err?.message || av().noGoogle;
      render();
    }
  }

  function _mountPaywallGoogle() {
    const slot = document.getElementById("bpwGoogleSlot");
    const st = document.getElementById("bpwGoogleStatus");
    if (!slot) return;
    _ensureBivecAuth().then(function (auth) {
      const curSlot = document.getElementById("bpwGoogleSlot");
      if (!curSlot || !_ctx || _ctx.view !== "guest_auth") return;
      auth.mountGoogleButton(curSlot, {
        fallbackEl: st,
        onStatus: function (msg) { const el = document.getElementById("bpwGoogleStatus"); if (el) el.textContent = msg || ""; },
        onError: function (msg) { if (_ctx) { _ctx.error = msg; render(); } },
        onSuccess: function (data, me) { _finishGoogleAuth(data, me); }
      });
    }).catch(function () {});
  }

  function pdfSafe(s) {
    return String(s == null ? "" : s)
      .replace(/[\u2014\u2013]/g, "-")
      .replace(/\u2265/g, ">=")
      .replace(/\u2264/g, "<=")
      .replace(/\u2192/g, "->")
      .replace(/\u20AC/g, "EUR")
      .replace(/[\u201C\u201D\u00AB\u00BB]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\u00B7/g, " - ")
      .replace(/[^\x20-\xFF]/g, "");
  }

  async function downloadProformaPdf(opts) {
    const o = opts || {};
    const t = getPwT();
    const isPro = o.plan === "pro_annual" || o.plan === "pro_anual";
    const org = pdfSafe(String(o.org || o.orgName || t.pdfDefOrg).trim());
    const tax = pdfSafe(String(o.tax || o.taxId || t.pdfDefTax).trim());
    const cty = pdfSafe(String(o.country || t.pdfDefCty).trim());
    const price = pdfSafe(String(o.price || (isPro ? "149" : "29")).trim());
    const desc = pdfSafe(String(o.desc || o.suiteName || (isPro
      ? (t.proTab + " (" + t.proSub + ")")
      : (t.passTab + " (" + t.passSub + ")"))).trim());
    const today = new Date().toISOString().slice(0, 10);
    const code = "PRO-" + today.slice(0, 4) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const payNote = pdfSafe(String(t.pdfPayNote || "").replace("{CODE}", code));

    if (!global.jspdf || !global.jspdf.jsPDF) {
      await new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.integrity = "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"; s.crossOrigin = "anonymous";
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    const doc = new global.jspdf.jsPDF({ unit: "mm", format: "a4" });
    doc.setFillColor(20, 43, 71);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold"); doc.setFontSize(16);
    doc.text("BIVEC Open Lab", 16, 13);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    doc.text(pdfSafe(t.pdfSub), 16, 20);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(pdfSafe(t.pdfQuoteNo + code), 194, 13, { align: "right" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    doc.text(pdfSafe(t.pdfDate + today + "  |  " + t.pdfValid), 194, 20, { align: "right" });

    doc.setTextColor(15, 23, 42);
    let y = 40;
    doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.text(pdfSafe(t.pdfClient), 16, y);
    doc.setFont("helvetica", "normal");
    const orgLines = doc.splitTextToSize(org, 122);
    doc.text(orgLines, 70, y);
    y += Math.max(7, orgLines.length * 5 + 2);
    doc.setFont("helvetica", "bold"); doc.text(pdfSafe(t.pdfTax), 16, y); doc.setFont("helvetica", "normal"); doc.text(tax, 70, y); y += 7;
    doc.setFont("helvetica", "bold"); doc.text(pdfSafe(t.pdfCountry), 16, y); doc.setFont("helvetica", "normal"); doc.text(cty, 70, y); y += 12;

    doc.setFillColor(241, 245, 249); doc.setDrawColor(203, 213, 225);
    doc.rect(16, y, 178, 9, "FD");
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(20, 43, 71);
    doc.text(pdfSafe(t.pdfConcept), 19, y + 6);
    doc.text(pdfSafe(t.pdfQty), 142, y + 6, { align: "center" });
    doc.text(pdfSafe(t.pdfTotalCol), 191, y + 6, { align: "right" });
    y += 9;

    const descLines = doc.splitTextToSize(pdfSafe(desc + t.pdfDescSuffix), 116);
    const rowH = Math.max(18, descLines.length * 5 + 8);
    doc.rect(16, y, 178, rowH);
    doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "normal"); doc.setFontSize(9.2);
    doc.text(descLines, 19, y + 6);
    doc.text("1", 142, y + 8, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.text("USD " + price + ".00", 191, y + 8, { align: "right" });
    y += rowH + 8;

    doc.setFontSize(12); doc.setTextColor(20, 43, 71);
    doc.text(pdfSafe(t.pdfGrandTotal + price + ".00"), 194, y, { align: "right" });
    y += 12;

    const privLines = doc.splitTextToSize(pdfSafe(t.pdfPriv), 170);
    doc.setFillColor(248, 250, 252); doc.rect(16, y, 178, privLines.length * 4.8 + 8, "FD");
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.8); doc.setTextColor(51, 65, 85);
    doc.text(privLines, 20, y + 6);
    y += privLines.length * 4.8 + 13;

    const payLines = doc.splitTextToSize(pdfSafe(t.pdfPayPrefix) + payNote, 170);
    doc.setFillColor(248, 250, 252); doc.rect(16, y, 178, payLines.length * 4.8 + 8, "FD");
    doc.text(payLines, 20, y + 6);

    doc.setFontSize(8); doc.setTextColor(100, 116, 139);
    doc.text("BIVEC Open Lab - lab@somosbivec.com - https://somosbivec.com" + ((global.BivecI18n && global.BivecI18n.route("plansBase", getPwLang())) || ({ en: "/en/plans/", pt: "/pt/planos/", fr: "/fr/tarifs/" }[getPwLang()] || "/instituciones/")), 105, 286, { align: "center" });

    const fname = "Proforma_" + code + "_BIVEC.pdf";
    const blob = doc.output("blob");
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      await global.BivecDownload.smartDownload(blob, fname);
    } else {
      doc.save(fname);
    }
    return { code, filename: fname };
  }

  async function _submitProformaPdf(priceArg, descArg) {
    if (!_ctx || _ctx.busy) return;
    const t = getPwT();
    const price = priceArg || _ctx._profPrice || (String(_ctx.activePlan === "pro_annual" ? PRECIOS.anual : _ctx.activePlan === "report_pass" ? PRECIOS.informe : PRECIOS.grupo));
    const desc = descArg || _ctx._profDesc || (t.passTab + " (" + t.passSub + ")");
    const org = (document.getElementById("bpwProfOrg")?.value || "").trim() || t.pdfDefOrg;
    const tax = (document.getElementById("bpwProfTax")?.value || "").trim() || t.pdfDefTax;
    const country = (document.getElementById("bpwProfCountry")?.value || "").trim() || t.pdfDefCty;
    _ctx.profOrg = org; _ctx.profTax = tax; _ctx.profCountry = country;
    _ctx.busy = true;
    const btn = document.getElementById("bpwProfBtn");
    if (btn) { btn.disabled = true; btn.textContent = t.profGen; }
    try {
      await downloadProformaPdf({ org, tax, country, price, desc });
      _ctx.busy = false;
      _ctx.view = "offer";
      _ctx.error = "";
      render();
    } catch (e) {
      _ctx.busy = false;
      _ctx.error = av().noPdf;
      render();
    }
  }

  async function checkLocalSuiteAccess(suiteTrigger) {
    const token = getSessionToken();
    if (!token) return { unlocked: false, isPro: false, credits: 0 };
    try {
      const r = await fetch(`${API_BASE}/api/me`, {
        headers: { "Authorization": `Bearer ${token}` },
        cache: "no-store"
      });
      if (!r.ok) return { unlocked: false, isPro: false, credits: 0 };
      const d = await r.json().catch(() => ({}));
      const wsList = Array.isArray(d.workspaces) ? d.workspaces : [];
      const activeWs = wsList.find(w => w.id === d.active_workspace_id) || wsList[0] || {};
      const isPro = activeWs.plan === "pro" || wsList.some(w => w.plan === "pro");
      const credits = Number(activeWs.study_pass_credits || 0);
      return {
        unlocked: isPro || credits > 0,
        isPro,
        credits,
        workspaceId: activeWs.id || "",
        workspaceName: activeWs.name || ({ en: "My workspace", pt: "Meu espaço", fr: "Mon espace" }[getPwLang()] || "Mi espacio"),
        userEmail: d.user?.email || ""
      };
    } catch (e) {
      return { unlocked: false, isPro: false, credits: 0 };
    }
  }

  function _setAuthMode(mode) {
    if (!_ctx) return;
    _ctx.authMode = mode === "login" ? "login" : "register";
    _ctx.error = "";
    render();
  }

  function _openProformaForm() {
    if (!_ctx) return;
    _ctx.view = "proforma_form";
    _ctx.error = "";
    render();
  }

  function _switchPlan(nextPlan) {
    if (!_ctx) return;
    if (_ctx.trigger === "studio_manuscript_pass") {
      _ctx.activePlan = "study_pass";
      _ctx.error = "";
      render();
      return;
    }
    _ctx.activePlan = nextPlan === "pro_annual" || nextPlan === "report_pass" ? nextPlan : "study_pass";
    _ctx.error = "";
    render();
  }

  function _backToOffer() {
    if (!_ctx) return;
    _ctx.view = "offer";
    _ctx.error = "";
    render();
  }

  function _runSampleZip() {
    const fn = _ctx?.onSampleZip;
    close();
    if (typeof fn === "function") fn();
  }

  function open(opts) {
    const o = opts || {};
    const trigger = o.trigger || "account_plan";
    const studyTriggers = new Set([
      "study_pass", "study_zip", "study_cap", "battery_chain", "pre_create_cap",
      "report_logo", "b2b_burnout_docx", "voc_school_zip", "nom035_b2b", "mdt58_b2b",
      "peru_sunafil_b2b", "colombia_pve_b2b", "chile_cealsm_b2b", "espana_fpsico_b2b", "brasil_nr1_b2b", "meta_pub_kit", "biblio_pub_kit", "sociogram_dossier_kit", "studio_manuscript_pass"
    ]);
    const validPref = (o.preferredPlan === "report_pass" || o.preferredPlan === "study_pass" || o.preferredPlan === "pro_annual") ? o.preferredPlan : "";
    const defaultPlan = (o.fromCheckoutReturn && validPref) ? validPref
      : trigger === "report_edit" ? "report_pass"
      : trigger === "studio_manuscript_pass" ? "study_pass"
      : (o.preferredPlan === "study_pass" || o.preferredPlan === "pro_annual")
      ? o.preferredPlan
      : (studyTriggers.has(trigger) ? "study_pass" : "pro_annual");

    _ctx = {
      trigger,
      source: o.source || "",
      esGrupo: Boolean(o.esGrupo),
      defaultPlan,
      lockPlan: Boolean(o.lockPlan),
      fromCheckoutReturn: Boolean(o.fromCheckoutReturn),
      activePlan: o.workspacePlan === "pro" && trigger === "account_plan" ? "pro_annual" : defaultPlan,
      view: (trigger === "account_plan" && o.workspacePlan === "pro") ? "pro_active" : "offer",
      authMode: "register",
      studyCode: o.studyCode || "",
      studyTitle: o.studyTitle || "",
      totalN: Number(o.totalN || 0),
      maxRows: Number(o.maxRows || 200),
      workspaceId: o.workspaceId || "",
      workspaceName: o.workspaceName || ({ en: "My workspace", pt: "Meu espaço", fr: "Mon espace" }[getPwLang()] || "Mi espacio"),
      workspacePlan: o.workspacePlan || "free",
      userEmail: o.userEmail || "",
      authToken: o.authToken || "",
      onSampleZip: o.onSampleZip || null,
      onUnlocked: o.onUnlocked || null,
      pendingPollRetry: null,
      busy: false,
      error: o.initialError || ""
    };

    const bg = ensureModal();
    bg.classList.remove("bpw-behind");
    bg.classList.add("open");
    if (!o.fromCheckoutReturn) mide("ve");
    if (!o.fromCheckoutReturn && !_bpwHistPushed) {
      try { history.pushState({ bpwModal: true }, ""); _bpwHistPushed = true; } catch (e) {}
    }
    render();
    // Warm up billing config in background while user reads the bullets
    getBillingConfig(false).catch(() => {});
  }

  // Auto-resume polling when returning from hosted redirect checkout (Dodo Payments / Creem / PayPal)
  function checkReturnFromCheckout() {
    try {
      const sp = new URLSearchParams(global.location.search);
      const st = String(sp.get("status") || sp.get("checkout_status") || "").toLowerCase();
      if (st === "failed" || st === "cancelled" || st === "canceled" || st === "expired") {
        let pendFail = null;
        try {
          const rawFail = sessionStorage.getItem("bivec:pending_checkout");
          if (rawFail) pendFail = JSON.parse(rawFail);
          sessionStorage.removeItem("bivec:pending_checkout");
        } catch (e) {}
        stripCheckoutParamsFromUrl();
        open({
          trigger: (pendFail && pendFail.trigger) || "account_plan",
          source: (pendFail && pendFail.source) || "",
          preferredPlan: (pendFail && pendFail.plan) || "study_pass",
          studyCode: (pendFail && pendFail.studyCode) || "",
          workspaceId: (pendFail && pendFail.workspaceId) || "",
          fromCheckoutReturn: true,
          initialError: getPwT().payCancelled
        });
        return;
      }
      const isPaid = sp.get("paid") === "1" || st === "succeeded" || st === "completed";
      if (!isPaid) return;
      const raw = sessionStorage.getItem("bivec:pending_checkout");
      if (!raw) return;
      const pend = JSON.parse(raw);
      if (!pend || Date.now() - Number(pend.ts || 0) > 3600000) return;
      const txId = sp.get("tx_id") || sp.get("payment_id") || sp.get("checkout_id") || sp.get("token") || pend.sessionId || "";
      // Keep ?paid=1 in URL until handleUnlockSuccess confirms activation so manual reload truly retries verification
      open({
        trigger: pend.trigger || "account_plan",
        source: pend.source || "",
        preferredPlan: pend.plan || "study_pass",
        studyCode: pend.studyCode || "",
        workspaceId: pend.workspaceId || "",
        fromCheckoutReturn: true
      });
      if (_ctx) {
        _ctx.view = "activating";
        _ctx.busy = true;
        render();
        pollActivation(txId, Boolean(pend.isStudyCredit));
      }
    } catch (e) {
      console.warn("[BIVEC Paywall] checkReturnFromCheckout error:", e);
    }
  }

  let _bpwHistPushed = false;
  let _bpwHistIgnore = false;

  function isOpen() {
    const bg = document.getElementById("bivecPaywallModal");
    return Boolean(bg && bg.classList.contains("open"));
  }

  function close(fromPopState) {
    const wasCheckoutReturn = Boolean(_ctx && _ctx.fromCheckoutReturn);
    const bg = document.getElementById("bivecPaywallModal");
    if (bg) {
      bg.classList.remove("open", "bpw-behind");
    }
    _ctx = null;
    if (!fromPopState && !wasCheckoutReturn && _bpwHistPushed) {
      _bpwHistPushed = false;
      if (history.state && history.state.bpwModal) {
        _bpwHistIgnore = true;
        global.__bpwClosing = true;
        setTimeout(function () { _bpwHistIgnore = false; global.__bpwClosing = false; }, 900);
        try { history.back(); } catch (e) { _bpwHistIgnore = false; global.__bpwClosing = false; }
      }
    } else {
      _bpwHistPushed = false;
    }
  }

  if (!global.__bpwListenersBound) {
    global.__bpwListenersBound = true;
    global.addEventListener("popstate", function (ev) {
      if (global.BivecVisor && global.BivecVisor.abierto()) return;
      if (_bpwHistIgnore) {
        _bpwHistIgnore = false;
        global.__bpwClosing = false;
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        return;
      }
      if (isOpen()) {
        close(true);
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      }
    }, true);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isOpen() && !_ctx?.busy) {
        close(false);
        if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      }
    }, true);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", checkReturnFromCheckout);
    } else {
      setTimeout(checkReturnFromCheckout, 150);
    }
  }

  if (PRECIOS.grupo !== _BASE.grupo || PRECIOS.anual !== _BASE.anual) {
    const todo = () => { ponPrecios(document.body); new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => ponPrecios(n.nodeType === 1 ? n : n.parentNode)))).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", todo); else todo();
  }

  global.BivecPaywall = {
    open,
    close,
    isOpen,
    downloadProformaPdf,
    checkLocalSuiteAccess,
    _startCheckout,
    _retryPollActivation,
    _switchPlan,
    _backToOffer,
    _setAuthMode,
    _openProformaForm,
    _submitProformaPdf,
    _submitManualRequest,
    _submitGuestAuth,
    _runSampleZip,
    _internal: {
      buildReturnUrl,
      stripCheckoutParamsFromUrl,
      getPwT
    }
  };
})(window);

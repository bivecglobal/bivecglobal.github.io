/* BIVEC Auth Inline v353 — Sesion en la misma pagina con Google FedCM Active Mode, One Tap y cuenta rapida.
   - Carga accounts.google.com/gsi/client solo bajo demanda (0 impacto en PageSpeed y 0 rastreo en paginas abiertas).
   - En Chrome Desktop (125+) y Android (128+) usa FedCM Active Mode (use_fedcm_for_button + button_auto_select):
     hoja nativa del navegador sin popups ni redirecciones fuera de la pagina actual.
   - En Safari / iOS / Firefox usa itp_support: true y cae limpiamente al flujo compatible + correo/contrasena. */
(function (global) {
  "use strict";
  if (global.BivecAuth) return;

  var API = "https://api.somosbivec.com";
  var GOOGLE_CLIENT_ID = "1009767385351-2mrjl80o4b2m810g8po9uhfdrrg4e9h0.apps.googleusercontent.com";
  var SESS_KEY = "bivec:session";
  var CACHE_KEY = "bivec:me_cache_v1";
  var LOGOUT_FLAG = "bivec:logged_out";

  function getLang() {
    if (global.BivecI18n && typeof global.BivecI18n.getLang === "function") return global.BivecI18n.getLang();
    var l = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
    var p = location.pathname;
    if (/^\/en(\/|$)/.test(p) || l === "en") return "en";
    if (/^\/pt(\/|$)/.test(p) || l === "pt") return "pt";
    if (/^\/fr(\/|$)/.test(p) || l === "fr") return "fr";
    if (/^\/de(\/|$)/.test(p) || l === "de") return "de";
    return "es";
  }

  var STRINGS = {
    es: {
      titleIn: "Continúa en esta página",
      subIn: "Inicia sesión sin salir de aquí ni perder lo que estás haciendo.",
      tabLogin: "Iniciar sesión",
      tabReg: "Crear cuenta",
      orEmail: "o con correo electrónico",
      nameLbl: "Nombre o institución",
      namePh: "Ej. Ana López",
      emailLbl: "Correo electrónico",
      emailPh: "tu@correo.com",
      passLbl: "Contraseña",
      passLblReg: "Contraseña (mín. 8 caracteres)",
      forgot: "¿Olvidaste tu contraseña?",
      btnLogin: "Entrar",
      btnReg: "Crear cuenta",
      busyLogin: "Entrando...",
      busyReg: "Creando cuenta...",
      googleVerify: "Verificando con Google...",
      googleFallback: "Si el botón de Google no aparece, inicia sesión con tu correo.",
      googleErr: "No se pudo iniciar sesión con Google.",
      errInvalidEmail: "Ingresa un correo electrónico válido.",
      errShortPass: "La contraseña debe tener al menos 8 caracteres.",
      errShortName: "Ingresa tu nombre (mínimo 2 caracteres).",
      errExists: "Ese correo ya tiene cuenta. Ingresa tu contraseña para entrar.",
      errCreds: "Correo o contraseña incorrectos.",
      errGeneric: "No se pudo completar el acceso. Intenta de nuevo.",
      toastSignedIn: "Sesión activa",
      toastSignedInAs: "Hola, {name}",
      toastSignedOut: "Sesión cerrada",
      openPanel: "Abrir mi panel y estudios",
      goPanelShort: "Mi panel",
      signOut: "Cerrar sesión",
      signingOut: "Cerrando...",
      accountTitle: "Tu cuenta BIVEC",
      planPro: "BIVEC Pro",
      planFree: "Plan gratuito",
      loadingAcct: "Cargando cuenta...",
      close: "Cerrar",
      showPass: "Mostrar contraseña",
      hidePass: "Ocultar contraseña",
      stayNote: "Tus datos y avances en esta página no se pierden."
    },
    en: {
      titleIn: "Continue on this page",
      subIn: "Sign in right here without leaving or losing your work.",
      tabLogin: "Sign in",
      tabReg: "Create account",
      orEmail: "or with email",
      nameLbl: "Name or organization",
      namePh: "e.g. Alex Smith",
      emailLbl: "Email",
      emailPh: "you@email.com",
      passLbl: "Password",
      passLblReg: "Password (min. 8 characters)",
      forgot: "Forgot password?",
      btnLogin: "Sign in",
      btnReg: "Create account",
      busyLogin: "Signing in...",
      busyReg: "Creating account...",
      googleVerify: "Verifying with Google...",
      googleFallback: "If the Google button does not load, sign in with your email.",
      googleErr: "Could not sign in with Google.",
      errInvalidEmail: "Enter a valid email address.",
      errShortPass: "Password must be at least 8 characters.",
      errShortName: "Enter your name (at least 2 characters).",
      errExists: "That email already has an account. Enter your password to sign in.",
      errCreds: "Incorrect email or password.",
      errGeneric: "Sign in failed. Please try again.",
      toastSignedIn: "Signed in · You stayed on this page",
      toastSignedInAs: "Signed in as {name}",
      toastSignedOut: "Signed out",
      openPanel: "Open my account",
      goPanelShort: "Dashboard",
      signOut: "Sign out",
      signingOut: "Signing out...",
      accountTitle: "Your BIVEC account",
      planPro: "BIVEC Pro",
      planFree: "Free plan",
      loadingAcct: "Loading account...",
      close: "Close",
      showPass: "Show password",
      hidePass: "Hide password",
      stayNote: "Your work on this page stays intact."
    },
    pt: {
      titleIn: "Continue nesta página",
      subIn: "Entre aqui mesmo sem sair nem perder o que está fazendo.",
      tabLogin: "Entrar",
      tabReg: "Criar conta",
      orEmail: "ou com e-mail",
      nameLbl: "Nome ou instituição",
      namePh: "Ex. Ana Silva",
      emailLbl: "E-mail",
      emailPh: "voce@email.com",
      passLbl: "Senha",
      passLblReg: "Senha (mín. 8 caracteres)",
      forgot: "Esqueceu sua senha?",
      btnLogin: "Entrar",
      btnReg: "Criar conta",
      busyLogin: "Entrando...",
      busyReg: "Criando conta...",
      googleVerify: "Verificando com o Google...",
      googleFallback: "Se o botão do Google não carregar, entre com seu e-mail.",
      googleErr: "Não foi possível entrar com o Google.",
      errInvalidEmail: "Digite um e-mail válido.",
      errShortPass: "A senha deve ter pelo menos 8 caracteres.",
      errShortName: "Digite seu nome (mínimo 2 caracteres).",
      errExists: "Este e-mail já tem conta. Digite sua senha para entrar.",
      errCreds: "E-mail ou senha incorretos.",
      errGeneric: "Não foi possível entrar. Tente novamente.",
      toastSignedIn: "Sessão iniciada · Você continuou nesta página",
      toastSignedInAs: "Sessão iniciada como {name}",
      toastSignedOut: "Sessão encerrada",
      openPanel: "Abrir minha conta",
      goPanelShort: "Meu painel",
      signOut: "Sair",
      signingOut: "Saindo...",
      accountTitle: "Sua conta BIVEC",
      planPro: "BIVEC Pro",
      planFree: "Plano gratuito",
      loadingAcct: "Carregando conta...",
      close: "Fechar",
      showPass: "Mostrar senha",
      hidePass: "Ocultar senha",
      stayNote: "Seu trabalho nesta página permanece salvo."
    },
    fr: {
      titleIn: "Continuer sur cette page",
      subIn: "Connectez-vous ici sans quitter ni perdre votre travail.",
      tabLogin: "Connexion",
      tabReg: "Créer un compte",
      orEmail: "ou par e-mail",
      nameLbl: "Nom ou organisation",
      namePh: "Ex. Camille Martin",
      emailLbl: "Adresse e-mail",
      emailPh: "vous@email.com",
      passLbl: "Mot de passe",
      passLblReg: "Mot de passe (8 caractères min.)",
      forgot: "Mot de passe oublié ?",
      btnLogin: "Se connecter",
      btnReg: "Créer un compte",
      busyLogin: "Connexion...",
      busyReg: "Création...",
      googleVerify: "Vérification avec Google...",
      googleFallback: "Si le bouton Google ne s'affiche pas, connectez-vous par e-mail.",
      googleErr: "Impossible de se connecter avec Google.",
      errInvalidEmail: "Entrez une adresse e-mail valide.",
      errShortPass: "Le mot de passe doit contenir au moins 8 caractères.",
      errShortName: "Entrez votre nom (2 caractères min.).",
      errExists: "Cet e-mail possède déjà un compte. Entrez votre mot de passe.",
      errCreds: "E-mail ou mot de passe incorrect.",
      errGeneric: "Échec de connexion. Veuillez réessayer.",
      toastSignedIn: "Connecté · Vous restez sur cette page",
      toastSignedInAs: "Connecté en tant que {name}",
      toastSignedOut: "Déconnecté",
      openPanel: "Ouvrir mon tableau de bord",
      goPanelShort: "Mon espace",
      signOut: "Se déconnecter",
      signingOut: "Déconnexion...",
      accountTitle: "Votre compte BIVEC",
      planPro: "BIVEC Pro",
      planFree: "Offre gratuite",
      loadingAcct: "Chargement...",
      close: "Fermer",
      showPass: "Afficher le mot de passe",
      hidePass: "Masquer le mot de passe",
      stayNote: "Votre travail sur cette page reste intact."
    },
    de: {
      titleIn: "Auf dieser Seite anmelden",
      subIn: "Melde dich direkt hier an, ohne diese Seite zu verlassen.",
      tabLogin: "Anmelden",
      tabReg: "Konto erstellen",
      orEmail: "oder mit E-Mail",
      nameLbl: "Name oder Organisation",
      namePh: "z. B. Anna Weber",
      emailLbl: "E-Mail-Adresse",
      emailPh: "name@beispiel.de",
      passLbl: "Passwort",
      passLblReg: "Passwort (mind. 8 Zeichen)",
      forgot: "Passwort vergessen?",
      btnLogin: "Anmelden",
      btnReg: "Konto erstellen",
      busyLogin: "Anmeldung...",
      busyReg: "Wird erstellt...",
      googleVerify: "Mit Google wird geprüft...",
      googleFallback: "Falls der Google-Button nicht lädt, melde dich per E-Mail an.",
      googleErr: "Anmeldung mit Google fehlgeschlagen.",
      errInvalidEmail: "Gib eine gültige E-Mail-Adresse ein.",
      errShortPass: "Das Passwort muss mindestens 8 Zeichen lang sein.",
      errShortName: "Gib deinen Namen ein (mind. 2 Zeichen).",
      errExists: "Diese E-Mail existiert bereits. Bitte Passwort eingeben.",
      errCreds: "E-Mail oder Passwort falsch.",
      errGeneric: "Anmeldung nicht möglich. Bitte erneut versuchen.",
      toastSignedIn: "Angemeldet · Du bleibst auf dieser Seite",
      toastSignedInAs: "Angemeldet als {name}",
      toastSignedOut: "Abgemeldet",
      openPanel: "Mein Dashboard öffnen",
      goPanelShort: "Dashboard",
      signOut: "Abmelden",
      signingOut: "Abmelden...",
      accountTitle: "Dein BIVEC-Konto",
      planPro: "BIVEC Pro",
      planFree: "Kostenlos",
      loadingAcct: "Konto wird geladen...",
      close: "Schließen",
      showPass: "Passwort anzeigen",
      hidePass: "Passwort verbergen",
      stayNote: "Deine Eingaben auf dieser Seite bleiben erhalten."
    }
  };

  function T() { return STRINGS[getLang()] || STRINGS.es; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function getToken() { try { return localStorage.getItem(SESS_KEY) || ""; } catch (e) { return ""; } }
  function setToken(tok) { try { if (tok) localStorage.setItem(SESS_KEY, tok); else localStorage.removeItem(SESS_KEY); } catch (e) {} }
  /** Lo que la cuenta dejó en este dispositivo: logo, nombre, registro, centro y plan. Al salir se borran también los informes a medio escribir. */
  function limpiaPrivado(salir) {
    ["bivec:report_logo_dataurl", "bivec:logos", "bivec:informe_prof", "bivec:report_defaults", "bivec:entitlements", "bivec:sin_logo"].concat(salir ? ["bivec:bfes_last_result", "bivec:saved_reports_v1"] : []).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    [global.localStorage, global.sessionStorage].forEach(function (S) {
      try { Object.keys(S).forEach(function (k) { if (k.indexOf("bivec:prl_unlocked:") === 0 || (salir && k.indexOf("bivec:informe_borrador:") === 0)) S.removeItem(k); }); } catch (e) {}
    });
  }
  function clearCache() { try { sessionStorage.removeItem(CACHE_KEY); } catch (e) {} }
  function readCache() { try { return JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null"); } catch (e) { return null; } }
  function writeCache(st) { try { if (st) sessionStorage.setItem(CACHE_KEY, JSON.stringify(st)); } catch (e) {} }
  function isDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }

  function canAutoSelect() {
    if (getToken()) return false;
    try {
      if (sessionStorage.getItem(LOGOUT_FLAG) === "1") return false;
      if (/[?&]logout=1\b/.test(location.search)) return false;
    } catch (e) {}
    return true;
  }

  function syncGlobalUi(detail) {
    try {
      var signed = !!getToken();
      document.documentElement.classList.toggle("bvc-signed", signed);
      if (typeof global.BivecChromeSyncAuth === "function") global.BivecChromeSyncAuth();
      global.dispatchEvent(new CustomEvent("bivec:auth-change", { detail: Object.assign({ signedIn: signed }, detail || {}) }));
    } catch (e) {}
  }

  // ---------- Lazy Google Identity Services + FedCM ----------
  var _gsiPromise = null;
  var _gsiInitialized = false;
  var _googleBusy = false;
  var _activeGoogleHandler = null;

  function ensureGsi() {
    if (global.google && global.google.accounts && global.google.accounts.id) return Promise.resolve(global.google.accounts.id);
    if (_gsiPromise) return _gsiPromise;
    _gsiPromise = new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      function waitReady(tries) {
        if (global.google && global.google.accounts && global.google.accounts.id) return resolve(global.google.accounts.id);
        if (tries >= 32) { _gsiPromise = null; return reject(new Error("GSI timeout")); }
        setTimeout(function () { waitReady(tries + 1); }, 250);
      }
      if (existing) { waitReady(0); return; }
      var s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.onload = function () { waitReady(0); };
      s.onerror = function () { _gsiPromise = null; reject(new Error("GSI load error")); };
      document.head.appendChild(s);
    });
    return _gsiPromise;
  }

  async function _exchangeGoogleCredential(credential) {
    var r = await fetch(API + "/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ credential: credential })
    });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok || !d.token) throw new Error(d.error || T().googleErr);
    return d;
  }

  async function _fetchMe(token) {
    var tok = token || getToken();
    if (!tok) return null;
    var r = await fetch(API + "/api/me", {
      headers: { Authorization: "Bearer " + tok, Accept: "application/json" }
    });
    if (r.status === 401) {
      setToken(""); limpiaPrivado(false);
      clearCache();
      syncGlobalUi({ signedIn: false, expired: true });
      return null;
    }
    if (!r.ok) return null;
    var data = await r.json().catch(function () { return null; });
    if (data && data.user) writeCache(data);
    return data;
  }

  async function _handleGoogleCallback(response) {
    if (_googleBusy) return;
    var cred = response && response.credential ? String(response.credential).trim() : "";
    var h = _activeGoogleHandler || {};
    if (!cred) {
      if (typeof h.onError === "function") h.onError(T().googleErr);
      return;
    }
    _googleBusy = true;
    if (typeof h.onStatus === "function") h.onStatus(T().googleVerify);
    try {
      var data = await _exchangeGoogleCredential(cred);
      try { sessionStorage.removeItem(LOGOUT_FLAG); } catch (e) {}
      setToken(data.token);
      clearCache();
      var me = await _fetchMe(data.token).catch(function () { return null; });
      syncGlobalUi({ signedIn: true, user: (me && me.user) || data.user, workspace: (me && me.active_workspace) || data.active_workspace, token: data.token, provider: "google" });
      if (typeof h.onSuccess === "function") {
        h.onSuccess(data, me);
      } else {
        close(false);
        var nm = (me && me.user && (me.user.name || me.user.email)) || (data.user && (data.user.name || data.user.email)) || "";
        showToast(nm ? T().toastSignedInAs.replace("{name}", nm.split(" ")[0]) : T().toastSignedIn, true);
      }
    } catch (ex) {
      if (typeof h.onError === "function") h.onError((ex && ex.message) || T().googleErr);
    } finally {
      _googleBusy = false;
      if (typeof h.onStatus === "function") h.onStatus("");
    }
  }

  async function initGsiOnce(autoSel) {
    var gsi = await ensureGsi();
    if (!_gsiInitialized) {
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: _handleGoogleCallback,
        ux_mode: "popup",
        auto_select: autoSel !== undefined ? !!autoSel : canAutoSelect(),
        use_fedcm_for_button: true,
        button_auto_select: true,
        itp_support: true,
        context: "use",
        cancel_on_tap_outside: true
      });
      _gsiInitialized = true;
    }
    return gsi;
  }

  async function mountGoogleButton(slotEl, opts) {
    if (!slotEl) return false;
    opts = opts || {};
    _activeGoogleHandler = {
      onSuccess: opts.onSuccess || null,
      onError: opts.onError || null,
      onStatus: opts.onStatus || null
    };
    try {
      var gsi = await initGsiOnce(opts.autoSelect);
      var w = Math.max(240, Math.min(368, Math.floor(slotEl.clientWidth || 336)));
      slotEl.innerHTML = "";
      gsi.renderButton(slotEl, {
        type: "standard",
        theme: isDark() ? "filled_black" : "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        locale: getLang(),
        width: w
      });
      if (opts.promptOneTap && canAutoSelect()) {
        try { gsi.prompt(); } catch (e) {}
      }
      return true;
    } catch (e) {
      if (opts.fallbackEl) opts.fallbackEl.textContent = T().googleFallback;
      return false;
    }
  }

  async function tryOneTap(opts) {
    if (getToken() || !canAutoSelect()) return false;
    opts = opts || {};
    _activeGoogleHandler = {
      onSuccess: opts.onSuccess || null,
      onError: opts.onError || null,
      onStatus: opts.onStatus || null
    };
    try {
      var gsi = await initGsiOnce(true);
      gsi.prompt();
      return true;
    } catch (e) {
      return false;
    }
  }

  function disableAutoSelect() {
    try { sessionStorage.setItem(LOGOUT_FLAG, "1"); } catch (e) {}
    try {
      if (global.google && global.google.accounts && global.google.accounts.id && typeof global.google.accounts.id.disableAutoSelect === "function") {
        global.google.accounts.id.disableAutoSelect();
      }
    } catch (e) {}
  }

  async function logout() {
    var tok = getToken();
    disableAutoSelect();
    if (tok) {
      try {
        await fetch(API + "/api/auth/logout", {
          method: "POST",
          headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }
        });
      } catch (e) {}
    }
    limpiaPrivado(true);
    setToken("");
    clearCache();
    syncGlobalUi({ signedIn: false });
  }

  // ---------- Styles & Toast ----------
  var CSS = [
    ".bva-bg{position:fixed;inset:0;z-index:1260;background:rgba(15,23,42,.52);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;pointer-events:none;transition:opacity .18s ease;font-family:Inter,InterFallback,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}",
    ".bva-bg.open{opacity:1;pointer-events:auto}",
    ".bva-bg *{box-sizing:border-box}",
    ".bva-card{width:100%;max-width:420px;max-height:92dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#FFFFFF;color:#0F172A;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 24px 56px -12px rgba(15,23,42,.28);padding:20px 22px 22px;transform:translateY(14px) scale(.98);transition:transform .2s cubic-bezier(.22,1,.36,1)}",
    ".bva-bg.open .bva-card{transform:translateY(0) scale(1)}",
    ".bva-grip{display:none;width:38px;height:4px;border-radius:99px;background:#CBD5E1;margin:0 auto 12px}",
    ".bva-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}",
    ".bva-brand{display:flex;align-items:center;gap:9px;min-width:0}",
    ".bva-brand h2{margin:0;font-size:1.05rem;font-weight:700;letter-spacing:-.015em;color:#0F172A;line-height:1.25}",
    ".bva-sub{margin:0 0 14px;font-size:.84rem;color:#475569;line-height:1.48}",
    ".bva-x{width:38px;height:38px;min-height:38px!important;flex:none;border-radius:10px;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;font-size:1rem;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}",
    ".bva-x:hover{background:#EEF2F7;color:#0F172A}",
    ".bva-gslot{min-height:44px;display:flex;justify-content:center;align-items:center;margin:2px 0 4px}",
    ".bva-gst{min-height:18px;font-size:.78rem;color:#475569;text-align:center;margin:2px 0 6px}",
    ".bva-div{display:flex;align-items:center;gap:10px;margin:8px 0 12px;color:#64748B;font-size:.78rem}",
    ".bva-div::before,.bva-div::after{content:'';flex:1;height:1px;background:#E2E8F0}",
    ".bva-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#EEF3F8;padding:3px;border-radius:12px;margin-bottom:12px}",
    ".bva-tabs button{min-height:38px;border:0;border-radius:9px;background:transparent;color:#475569;font:600 .84rem/1 inherit;cursor:pointer}",
    ".bva-tabs button[aria-selected='true']{background:#FFFFFF;color:#142B47;box-shadow:0 1px 3px rgba(15,23,42,.1)}",
    ".bva-err{margin:0 0 10px;padding:8px 11px;border-radius:9px;background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;font-size:.82rem;line-height:1.4;display:none}",
    ".bva-err.show{display:block}",
    ".bva-f{margin-bottom:10px}",
    ".bva-f-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}",
    ".bva-f label{display:block;font-size:.8rem;font-weight:600;color:#334155}",
    ".bva-f a{font-size:.76rem;font-weight:600;color:#0F766E;text-decoration:underline;text-underline-offset:2px}",
    ".bva-inp-wrap{position:relative}",
    ".bva-inp{width:100%;min-height:44px;padding:9px 12px;border:1px solid #CBD5E1;border-radius:10px;background:#FFFFFF;color:#0F172A;font:400 16px/1.3 inherit}",
    ".bva-inp:focus{outline:2px solid #142B47;outline-offset:1px;border-color:#142B47}",
    ".bva-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;min-height:36px!important;border:0;background:transparent;color:#64748B;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border-radius:8px}",
    ".bva-btn{width:100%;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #142B47;background:#142B47;color:#FFFFFF;font:600 .9rem/1.2 inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;text-decoration:none!important;margin-top:4px;white-space:nowrap}",
    ".bva-btn:hover{background:#0D1E33;border-color:#0D1E33}",
    ".bva-btn:disabled{opacity:.6;cursor:wait}",
    ".bva-btn-ghost{background:#EEF3F8;border-color:#D7E2EE;color:#142B47!important;margin-top:8px}",
    ".bva-btn-ghost:hover{background:#E2EBF4;border-color:#B8C8DC}",
    ".bva-btn-danger{background:#FFF;border-color:#FECACA;color:#991B1B!important;margin-top:8px}",
    ".bva-btn-danger:hover{background:#FEF2F2}",
    ".bva-note{margin:11px 0 0;font-size:.76rem;color:#64748B;text-align:center;line-height:1.4}",
    ".bva-user{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:14px}",
    ".bva-av{width:42px;height:42px;border-radius:999px;background:#142B47;color:#FFFFFF;font:700 1rem/1 inherit;display:inline-flex;align-items:center;justify-content:center;flex:none}",
    ".bva-uinfo{min-width:0;flex:1}",
    ".bva-uname{font-size:.92rem;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bva-umail{font-size:.78rem;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bva-plan{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:700;background:#ECFDF5;color:#0F766E;border:1px solid #A7F3D0}",
    ".bva-toast{position:fixed;left:12px;right:12px;bottom:calc(68px + env(safe-area-inset-bottom,0px));transform:translateY(14px);z-index:10130;background:#0F172A;color:#F8FAFC;padding:10px 12px 10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 30px rgba(15,23,42,.28);font:500 .85rem/1.3 Inter,InterFallback,system-ui,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:0;pointer-events:none;transition:opacity .18s ease,transform .2s ease;box-sizing:border-box}",
    ".bva-toast.show{opacity:1;pointer-events:auto;transform:translateY(0)}",
    ".bva-toast .bva-tmsg{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-flex;align-items:center;gap:8px}",
    ".bva-toast .bva-tdot{width:8px;height:8px;border-radius:999px;background:#14B8A6;flex:none}",
    ".bva-toast a{flex:none;display:inline-flex;align-items:center;min-height:32px;padding:0 11px;border-radius:8px;background:rgba(94,234,212,.14);color:#5EEAD4!important;font-weight:600;font-size:.8rem;text-decoration:none!important;white-space:nowrap}",
    "@media(min-width:681px){.bva-toast{left:50%;right:auto;bottom:24px;width:max-content;max-width:min(440px,calc(100vw - 32px));transform:translate(-50%,14px);gap:14px}.bva-toast.show{transform:translate(-50%,0)}}",
    "@media(max-width:680px){.bva-bg{align-items:flex-end;padding:0}.bva-card{max-width:none;border-radius:20px 20px 0 0;border-bottom:0;padding:12px 18px calc(22px + env(safe-area-inset-bottom,0px));transform:translateY(100%)}.bva-bg.open .bva-card{transform:translateY(0)}.bva-grip{display:block}.bva-btn{min-height:48px;border-radius:12px;font-size:.94rem}}",
    "html[data-theme='dark'] .bva-card{background:#131F33;color:#F1F5F9;border-color:#263754}",
    "html[data-theme='dark'] .bva-gslot{color-scheme:light}",
    "html[data-theme='dark'] .bva-brand h2,html[data-theme='dark'] .bva-uname{color:#F8FAFC}",
    "html[data-theme='dark'] .bva-sub,html[data-theme='dark'] .bva-umail,html[data-theme='dark'] .bva-gst,html[data-theme='dark'] .bva-note,html[data-theme='dark'] .bva-div{color:#94A3B8}",
    "html[data-theme='dark'] .bva-x{background:#1E2E47;border-color:#33496B;color:#E2E8F0}",
    "html[data-theme='dark'] .bva-tabs{background:#0E1726}",
    "html[data-theme='dark'] .bva-tabs button{color:#94A3B8}",
    "html[data-theme='dark'] .bva-tabs button[aria-selected='true']{background:#1E2E47;color:#F8FAFC}",
    "html[data-theme='dark'] .bva-f label{color:#CBD5E1}",
    "html[data-theme='dark'] .bva-f a{color:#5EEAD4}",
    "html[data-theme='dark'] .bva-inp{background:#0E1726;border-color:#33496B;color:#F8FAFC}",
    "html[data-theme='dark'] .bva-div::before,html[data-theme='dark'] .bva-div::after{background:#263754}",
    "html[data-theme='dark'] .bva-user{background:#0E1726;border-color:#263754}",
    "html[data-theme='dark'] .bva-btn-ghost{background:#1E2E47;border-color:#33496B;color:#F1F5F9!important}",
    "html[data-theme='dark'] .bva-btn-danger{background:#1E1418;border-color:#7F1D1D;color:#FCA5A5!important}",
    "html[data-theme='dark'] .bva-err{background:#2A1215;border-color:#7F1D1D;color:#FCA5A5}",
    "@media(prefers-reduced-motion:reduce){.bva-bg,.bva-card,.bva-toast{transition:none!important}}"
  ].join("");

  function ensureStyles() {
    if (document.getElementById("bvaStyles")) return;
    var s = document.createElement("style");
    s.id = "bvaStyles";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var _toastTimer = null;
  function showToast(msg, withPanelLink) {
    ensureStyles();
    var el = document.getElementById("bvaToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "bvaToast";
      el.className = "bva-toast no-print";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.addEventListener("click", function (ev) {
        if (!ev.target || !ev.target.closest || !ev.target.closest("a")) el.classList.remove("show");
      });
      document.body.appendChild(el);
    }
    el.innerHTML = '<span class="bva-tmsg"><i class="bva-tdot" aria-hidden="true"></i>' + esc(msg) + '</span>' + (withPanelLink ? '<a href="' + (({ en: "/en/account/", pt: "/pt/conta/", fr: "/fr/compte/" })[getLang()] || "/app/") + '" rel="nofollow">' + esc(T().goPanelShort) + " &#8594;</a>" : "");
    el.classList.add("show");
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3600);
  }

  var LOGO_SVG = '<svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none"><rect width="32" height="32" rx="7" fill="#142B47"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg>';
  var EYE_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  // ---------- Modal / Bottom Sheet Controller ----------
  var _bg = null;
  var _card = null;
  var _mode = "login";
  var _opts = {};
  var _prevFocus = null;
  var _prevOv = "";
  var _histPushed = false;
  var _ignPop = false;
  var _ignPopT = null;
  var _busy = false;
  var _oneTapShownInOpen = false;

  function ensureDom() {
    ensureStyles();
    if (_bg) return;
    _bg = document.createElement("div");
    _bg.id = "bvaModalBg";
    _bg.className = "bva-bg no-print";
    _bg.setAttribute("role", "dialog");
    _bg.setAttribute("aria-modal", "true");
    _bg.setAttribute("aria-labelledby", "bvaTitle");
    _card = document.createElement("div");
    _card.className = "bva-card";
    _bg.appendChild(_card);
    document.body.appendChild(_bg);

    _bg.addEventListener("click", function (e) {
      if (e.target === _bg) close(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && _bg && _bg.classList.contains("open")) close(false);
    });
    global.addEventListener("popstate", function (e) {
      if (_ignPop) {
        _ignPop = false;
        clearTimeout(_ignPopT);
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        return;
      }
      if (_bg && _bg.classList.contains("open")) {
        close(true);
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      }
    });
  }

  function showErr(msg) {
    var el = _card && _card.querySelector("#bvaErr");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.toggle("show", !!msg);
  }

  function renderSignedIn(meData) {
    var t = T();
    var u = (meData && meData.user) || {};
    var wsList = (meData && meData.workspaces) || [];
    var isPro = wsList.some(function (w) { return w && w.plan === "pro"; });
    var name = u.name || (u.email ? u.email.split("@")[0] : t.accountTitle);
    var email = u.email || (meData ? "" : t.loadingAcct);
    var ini = (name || "B").trim().charAt(0).toUpperCase();

    _card.innerHTML =
      '<div class="bva-grip" aria-hidden="true"></div>' +
      '<div class="bva-hd">' +
        '<div class="bva-brand">' + LOGO_SVG + '<h2 id="bvaTitle">' + esc(t.accountTitle) + '</h2></div>' +
        '<button type="button" class="bva-x" data-bva-close aria-label="' + esc(t.close) + '">&#10005;</button>' +
      '</div>' +
      '<div class="bva-user">' +
        '<div class="bva-av" aria-hidden="true">' + esc(ini) + '</div>' +
        '<div class="bva-uinfo">' +
          '<div class="bva-uname">' + esc(name) + '</div>' +
          '<div class="bva-umail">' + esc(email) + '</div>' +
          (meData ? '<span class="bva-plan">' + esc(isPro ? t.planPro : t.planFree) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<a class="bva-btn" href="' + (({ en: "/en/account/", pt: "/pt/conta/", fr: "/fr/compte/" })[getLang()] || "/app/") + '" rel="nofollow">' + esc(t.openPanel) + ' &#8594;</a>' +
      '<button type="button" class="bva-btn bva-btn-danger" id="bvaLogoutBtn">' + esc(t.signOut) + '</button>';

    var cl = _card.querySelector("[data-bva-close]");
    if (cl) cl.onclick = function () { close(false); };
    var lo = _card.querySelector("#bvaLogoutBtn");
    if (lo) {
      lo.onclick = async function () {
        lo.disabled = true;
        lo.textContent = t.signingOut;
        await logout();
        close(false);
        showToast(t.toastSignedOut, false);
      };
    }
  }

  function renderAuthForm() {
    var t = T();
    var isReg = _mode === "register";
    var subTxt = (_opts && _opts.reason) ? _opts.reason : t.subIn;

    _card.innerHTML =
      '<div class="bva-grip" aria-hidden="true"></div>' +
      '<div class="bva-hd">' +
        '<div class="bva-brand">' + LOGO_SVG + '<h2 id="bvaTitle">' + esc(t.titleIn) + '</h2></div>' +
        '<button type="button" class="bva-x" data-bva-close aria-label="' + esc(t.close) + '">&#10005;</button>' +
      '</div>' +
      '<p class="bva-sub">' + esc(subTxt) + '</p>' +
      '<div id="bvaGoogleSlot" class="bva-gslot"></div>' +
      '<div id="bvaGoogleStatus" class="bva-gst" aria-live="polite"></div>' +
      '<div class="bva-div"><span>' + esc(t.orEmail) + '</span></div>' +
      '<div class="bva-tabs" role="tablist">' +
        '<button type="button" role="tab" aria-selected="' + (!isReg ? "true" : "false") + '" data-bva-mode="login">' + esc(t.tabLogin) + '</button>' +
        '<button type="button" role="tab" aria-selected="' + (isReg ? "true" : "false") + '" data-bva-mode="register">' + esc(t.tabReg) + '</button>' +
      '</div>' +
      '<div id="bvaErr" class="bva-err" role="alert"></div>' +
      '<form id="bvaForm" novalidate>' +
        (isReg ? (
          '<div class="bva-f">' +
            '<label for="bvaName">' + esc(t.nameLbl) + '</label>' +
            '<input id="bvaName" class="bva-inp" type="text" maxlength="80" autocomplete="name" placeholder="' + esc(t.namePh) + '">' +
          '</div>'
        ) : "") +
        '<div class="bva-f">' +
          '<label for="bvaEmail">' + esc(t.emailLbl) + '</label>' +
          '<input id="bvaEmail" class="bva-inp" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(t.emailPh) + '">' +
        '</div>' +
        '<div class="bva-f">' +
          '<div class="bva-f-row">' +
            '<label for="bvaPass">' + esc(isReg ? t.passLblReg : t.passLbl) + '</label>' +
            (!isReg ? '<a href="' + (({ en: "/en/account/", pt: "/pt/conta/", fr: "/fr/compte/" })[getLang()] || "/app/") + '#forgot" rel="nofollow">' + esc(t.forgot) + '</a>' : "") +
          '</div>' +
          '<div class="bva-inp-wrap">' +
            '<input id="bvaPass" class="bva-inp" style="padding-right:46px" type="password" autocomplete="' + (isReg ? "new-password" : "current-password") + '" placeholder="••••••••">' +
            '<button type="button" class="bva-eye" id="bvaEye" aria-label="' + esc(t.showPass) + '">' + EYE_SVG + '</button>' +
          '</div>' +
        '</div>' +
        '<button type="submit" class="bva-btn" id="bvaSubmit">' + esc(isReg ? t.btnReg : t.btnLogin) + '</button>' +
      '</form>' +
      '<p class="bva-note">' + esc(t.stayNote) + '</p>';

    var cl = _card.querySelector("[data-bva-close]");
    if (cl) cl.onclick = function () { close(false); };

    Array.prototype.forEach.call(_card.querySelectorAll("[data-bva-mode]"), function (b) {
      b.onclick = function () {
        var next = b.getAttribute("data-bva-mode");
        if (next && next !== _mode) {
          var prevEmail = (_card.querySelector("#bvaEmail") || {}).value || "";
          _mode = next;
          renderAuthForm();
          var em = _card.querySelector("#bvaEmail");
          if (em && prevEmail) em.value = prevEmail;
        }
      };
    });

    var eye = _card.querySelector("#bvaEye");
    var passEl = _card.querySelector("#bvaPass");
    if (eye && passEl) {
      eye.onclick = function () {
        var show = passEl.type === "password";
        passEl.type = show ? "text" : "password";
        eye.setAttribute("aria-label", show ? t.hidePass : t.showPass);
      };
    }

    var form = _card.querySelector("#bvaForm");
    if (form) form.onsubmit = submitEmailAuth;

    var slot = _card.querySelector("#bvaGoogleSlot");
    var st = _card.querySelector("#bvaGoogleStatus");
    var promptNow = !_oneTapShownInOpen;
    _oneTapShownInOpen = true;
    mountGoogleButton(slot, {
      promptOneTap: promptNow,
      fallbackEl: st,
      onStatus: function (m) { if (st) st.textContent = m || ""; },
      onError: function (m) { showErr(m); },
      onSuccess: function (data, me) {
        var cb = _opts && _opts.onSuccess;
        close(false);
        var nm = (me && me.user && (me.user.name || me.user.email)) || (data.user && (data.user.name || data.user.email)) || "";
        showToast(nm ? t.toastSignedInAs.replace("{name}", nm.split(" ")[0]) : t.toastSignedIn, true);
        if (typeof cb === "function") try { cb(data, me); } catch (e) {}
      }
    });
  }

  async function submitEmailAuth(e) {
    e.preventDefault();
    if (_busy) return;
    var t = T();
    var isReg = _mode === "register";
    var email = ((_card.querySelector("#bvaEmail") || {}).value || "").trim();
    var pass = ((_card.querySelector("#bvaPass") || {}).value || "");
    var name = isReg ? (((_card.querySelector("#bvaName") || {}).value || "").trim()) : "";

    if (isReg && name.length < 2) { showErr(t.errShortName); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showErr(t.errInvalidEmail); return; }
    if (pass.length < 8) { showErr(t.errShortPass); return; }

    showErr("");
    _busy = true;
    var btn = _card.querySelector("#bvaSubmit");
    if (btn) { btn.disabled = true; btn.textContent = isReg ? t.busyReg : t.busyLogin; }
    try {
      var endpoint = isReg ? "/api/auth/register" : "/api/auth/login";
      var body = isReg ? { email: email, password: pass, name: name } : { email: email, password: pass };
      var r = await fetch(API + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      });
      var d = await r.json().catch(function () { return {}; });
      if (isReg && r.status === 409) {
        _mode = "login";
        renderAuthForm();
        var em = _card.querySelector("#bvaEmail");
        if (em) em.value = email;
        showErr(t.errExists);
        return;
      }
      if (r.status === 401) throw new Error(t.errCreds);
      if (!r.ok || !d.token) throw new Error(d.error || t.errGeneric);

      try { sessionStorage.removeItem(LOGOUT_FLAG); } catch (x) {}
      setToken(d.token);
      clearCache();
      var me = await _fetchMe(d.token).catch(function () { return null; });
      syncGlobalUi({ signedIn: true, user: (me && me.user) || d.user, workspace: (me && me.active_workspace) || d.active_workspace, token: d.token, provider: "email" });
      var cb = _opts && _opts.onSuccess;
      close(false);
      var nm = (me && me.user && (me.user.name || me.user.email)) || (d.user && (d.user.name || d.user.email)) || name || "";
      showToast(nm ? t.toastSignedInAs.replace("{name}", nm.split(" ")[0]) : t.toastSignedIn, true);
      if (typeof cb === "function") try { cb(d, me); } catch (x) {}
    } catch (ex) {
      showErr((ex && ex.message) || t.errGeneric);
    } finally {
      _busy = false;
      if (btn && btn.isConnected) {
        btn.disabled = false;
        btn.textContent = _mode === "register" ? t.btnReg : t.btnLogin;
      }
    }
  }

  function open(opts) {
    _opts = opts || {};
    _mode = _opts.mode === "register" ? "register" : "login";
    ensureDom();
    _prevFocus = document.activeElement;
    _prevOv = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (getToken()) {
      var cached = readCache();
      renderSignedIn(cached);
      _fetchMe().then(function (fresh) {
        if (!_bg || !_bg.classList.contains("open")) return;
        if (fresh) renderSignedIn(fresh);
        else if (!getToken()) renderAuthForm();
      });
    } else {
      renderAuthForm();
    }

    _bg.classList.add("open");
    if (!_histPushed) {
      try { history.pushState({ bvcAuth: true }, ""); _histPushed = true; } catch (e) {}
    }
    var cl = _card.querySelector("[data-bva-close]");
    if (cl) try { cl.focus({ preventScroll: true }); } catch (e) {}
  }

  function close(fromPop) {
    if (!_bg || !_bg.classList.contains("open")) return;
    _bg.classList.remove("open");
    document.body.style.overflow = _prevOv || "";
    if (_histPushed) {
      _histPushed = false;
      if (!fromPop && history.state && history.state.bvcAuth) {
        _ignPop = true;
        clearTimeout(_ignPopT);
        _ignPopT = setTimeout(function () { _ignPop = false; }, 350);
        try { history.back(); } catch (e) { _ignPop = false; }
      }
    }
    if (_prevFocus && typeof _prevFocus.focus === "function") {
      try { _prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  global.BivecAuth = {
    open: open,
    close: function () { close(false); },
    isSignedIn: function () { return !!getToken(); },
    mountGoogleButton: mountGoogleButton,
    tryOneTap: tryOneTap,
    disableAutoSelect: disableAutoSelect,
    logout: logout,
    limpiaPrivado: limpiaPrivado,
    me: function () { return _fetchMe(); },
    showToast: showToast,
    GOOGLE_CLIENT_ID: GOOGLE_CLIENT_ID
  };

  if (global.__bvcAuthPendingOpen) {
    var pending = global.__bvcAuthPendingOpen;
    global.__bvcAuthPendingOpen = null;
    open(typeof pending === "object" ? pending : {});
  }
})(window);

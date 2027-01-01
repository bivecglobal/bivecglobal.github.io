/* BIVEC Open Lab — Smart WebView Detection & Mobile-Safe Download Helper (0 PII · v29.9) */
(function () {
  var UA = navigator.userAgent || "";
  var IS_ANDROID = /Android/i.test(UA);
  var IS_IOS = /iPhone|iPad|iPod/i.test(UA);
  var IS_IOS_WEBVIEW = IS_IOS && /AppleWebKit/i.test(UA) && !/Safari\/|CriOS\/|FxiOS\/|EdgiOS\//i.test(UA);
  var IS_IN_APP = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|BytedanceWebview|musical_ly|TikTok|LinkedInApp|Reddit|Telegram|GSA\/|Line\/|; wv\)/i.test(UA) || IS_IOS_WEBVIEW;
  var DL_LANG = (function () {
    var h = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
    return (h === "en" || h === "pt" || h === "fr") ? h : "es";
  })();
  var DL_TXT = {
    es: {
      aria: "Abrir en navegador externo",
      and: "Estás en el navegador interno de WhatsApp/Instagram. Ábrelo en <strong>Chrome</strong> para guardar tu archivo sin bloqueos.",
      ios: "Estás dentro de una app (WhatsApp/Instagram). Copia el enlace y ábrelo en <strong>Safari</strong> (o toca ⋯ → Abrir en navegador).",
      gen: "Estás en un navegador interno. Ábrelo en <strong>Chrome o Safari</strong> para descargar tu archivo sin bloqueos.",
      openChrome: "Abrir en Chrome ↗",
      copyIos: "Copiar enlace para Safari",
      copyGen: "Copiar enlace",
      copied: "Enlace copiado",
      copyFail: "Copia desde arriba",
      closeAria: "Cerrar aviso de navegador interno",
      toastAnd: "Si la app bloquea la descarga, toca «Abrir en Chrome» arriba.",
      toastIos: "Si la app bloquea la descarga, copia el enlace arriba y ábrelo en Safari."
    },
    en: {
      aria: "Open in external browser",
      and: "You are in an in-app browser (WhatsApp/Instagram). Open in <strong>Chrome</strong> so your file downloads cleanly.",
      ios: "You are in an in-app browser. Copy this link and open it in <strong>Safari</strong> (or tap ⋯ → Open in browser).",
      gen: "You are in an in-app browser. Open in <strong>Chrome or Safari</strong> so downloads work without blocks.",
      openChrome: "Open in Chrome ↗",
      copyIos: "Copy link for Safari",
      copyGen: "Copy link",
      copied: "Link copied",
      copyFail: "Copy from top bar",
      closeAria: "Close in-app browser notice",
      toastAnd: "If this app blocks downloads, tap «Open in Chrome» above.",
      toastIos: "If this app blocks downloads, copy the link above and open in Safari."
    },
    pt: {
      aria: "Abrir no navegador externo",
      and: "Você está no navegador interno do WhatsApp/Instagram. Abra no <strong>Chrome</strong> para baixar seu arquivo sem bloqueios.",
      ios: "Você está dentro de um app. Copie o link e abra no <strong>Safari</strong> (ou toque em ⋯ → Abrir no navegador).",
      gen: "Você está em um navegador interno. Abra no <strong>Chrome ou Safari</strong> para baixar sem bloqueios.",
      openChrome: "Abrir no Chrome ↗",
      copyIos: "Copiar link para Safari",
      copyGen: "Copiar link",
      copied: "Link copiado",
      copyFail: "Copie pela barra",
      closeAria: "Fechar aviso de navegador interno",
      toastAnd: "Se o app bloquear o download, toque em «Abrir no Chrome» acima.",
      toastIos: "Se o app bloquear o download, copie o link acima e abra no Safari."
    },
    fr: {
      aria: "Ouvrir dans un navigateur externe",
      and: "Vous êtes dans un navigateur intégré (WhatsApp/Instagram). Ouvrez dans <strong>Chrome</strong> pour télécharger sans blocage.",
      ios: "Vous êtes dans une application. Copiez le lien et ouvrez-le dans <strong>Safari</strong> (ou touchez ⋯ → Ouvrir dans le navigateur).",
      gen: "Vous êtes dans un navigateur intégré. Ouvrez dans <strong>Chrome ou Safari</strong> pour télécharger sans blocage.",
      openChrome: "Ouvrir dans Chrome ↗",
      copyIos: "Copier le lien pour Safari",
      copyGen: "Copier le lien",
      copied: "Lien copié",
      copyFail: "Copiez depuis la barre",
      closeAria: "Fermer l'avis de navigateur intégré",
      toastAnd: "Si l'app bloque le téléchargement, touchez « Ouvrir dans Chrome » ci-dessus.",
      toastIos: "Si l'app bloque le téléchargement, copiez le lien ci-dessus et ouvrez dans Safari."
    }
  }[DL_LANG];

  function buildChromeIntent(url) {
    try {
      var u = new URL(url || window.location.href);
      return "intent://" + u.host + u.pathname + u.search + u.hash + "#Intent;scheme=" + u.protocol.replace(":", "") + ";package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(u.href) + ";end";
    } catch (e) {
      return url || window.location.href;
    }
  }

  function copyCurrentUrl(btn) {
    var href = window.location.href;
    var done = function (ok) {
      if (!btn) return;
      var orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;
      btn.textContent = ok ? DL_TXT.copied : DL_TXT.copyFail;
      setTimeout(function () { btn.textContent = orig; }, 2200);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(href).then(function () { done(true); }, function () { done(false); });
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = href;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e) {
        done(false);
      }
    }
  }

  function revealWebviewBanner(forceShow) {
    if (!IS_IN_APP) return;
    try {
      if (!forceShow && sessionStorage.getItem("bivec:wv_dismissed") === "1") return;
    } catch (e) {}
    if (!forceShow) {
      var sp = new URLSearchParams(window.location.search);
      if (sp.get("estudio") && !sp.get("panel")) return;
    }
    var bar = document.getElementById("webviewBar");
    if (!bar) {
      if (!document.body) return;
      bar = document.createElement("div");
      bar.id = "webviewBar";
      bar.className = "no-print";
      bar.style.cssText = "background:#FFFBEB;border-bottom:1px solid #FCD34D;padding:0.55rem 0.85rem;position:relative;z-index:1200;";
      document.body.insertBefore(bar, document.body.firstChild);
    }
    bar.hidden = false;
    bar.removeAttribute("hidden");
    bar.style.display = "block";
    bar.classList.add("show");
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", DL_TXT.aria);

    if (!bar.dataset.intentWired) {
      bar.dataset.intentWired = "1";
      bar.innerHTML = "";

      var row = document.createElement("div");
      row.style.cssText = "max-width:720px;margin:0 auto;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0.45rem 0.6rem;";

      var msg = document.createElement("span");
      msg.style.cssText = "font-size:0.82rem;line-height:1.4;color:#78350F;";
      msg.innerHTML = IS_ANDROID ? DL_TXT.and : (IS_IOS ? DL_TXT.ios : DL_TXT.gen);
      row.appendChild(msg);

      var acts = document.createElement("span");
      acts.style.cssText = "display:inline-flex;align-items:center;gap:0.45rem;flex-wrap:wrap;";

      if (IS_ANDROID) {
        var chromeBtn = document.createElement("a");
        chromeBtn.href = buildChromeIntent(window.location.href);
        chromeBtn.textContent = DL_TXT.openChrome;
        chromeBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0.35rem 0.82rem;border-radius:8px;background:#142B47;color:#FFFFFF;font-weight:600;text-decoration:none;font-size:0.8125rem;";
        acts.appendChild(chromeBtn);
      }

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = IS_IOS ? DL_TXT.copyIos : DL_TXT.copyGen;
      copyBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0.35rem 0.78rem;border-radius:8px;background:#FFFFFF;color:#142B47;border:1px solid #CBD5E1;font:inherit;font-weight:600;font-size:0.8125rem;cursor:pointer;";
      copyBtn.addEventListener("click", function () { copyCurrentUrl(copyBtn); });
      acts.appendChild(copyBtn);

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", DL_TXT.closeAria);
      closeBtn.textContent = "×";
      closeBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:8px;background:transparent;color:#78350F;border:1px solid rgba(120,53,15,0.28);font:inherit;font-size:1.1rem;line-height:1;cursor:pointer;";
      closeBtn.addEventListener("click", function () {
        bar.style.display = "none";
        bar.classList.remove("show");
        bar.hidden = true;
        try { sessionStorage.setItem("bivec:wv_dismissed", "1"); } catch (e) {}
      });
      acts.appendChild(closeBtn);

      row.appendChild(acts);
      bar.appendChild(row);
    }
  }

  function initWebviewBanner() {
    revealWebviewBanner(false);
  }

  function notifyInAppFallback() {
    revealWebviewBanner(true);
    var t = document.getElementById("bivecToast") || document.getElementById("toast");
    if (!t && document.body) {
      t = document.createElement("div");
      t.id = "bivecToast";
      t.setAttribute("role", "status");
      t.style.cssText = "position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#0F172A;color:#F8FAFC;padding:0.65rem 1rem;border-radius:10px;font-size:0.84rem;z-index:9999;max-width:92vw;box-shadow:0 10px 30px rgba(0,0,0,0.3);display:none;";
      document.body.appendChild(t);
    }
    if (t) {
      t.textContent = IS_ANDROID ? DL_TXT.toastAnd : DL_TXT.toastIos;
      t.classList.add("show");
      t.style.display = "block";
      setTimeout(function () { t.classList.remove("show"); if (t.id === "bivecToast") t.style.display = "none"; }, 4800);
    }
  }

  /** Todo PDF se ve antes de bajar. Si el visor no carga, se descarga como siempre. */
  var visor;
  function traeVisor() {
    if (window.BivecVisor) return Promise.resolve(window.BivecVisor);
    return visor = visor || new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = "/shared/bivec-visor.js?v=20261231v467"; s.onload = function () { ok(window.BivecVisor); }; s.onerror = function () { visor = null; mal(new Error("visor")); }; document.head.appendChild(s); });
  }
  async function smartDownload(blob, filename, o) {
    if (/\.pdf$/i.test(filename) && !(o && o.directo)) {
      var V = null; try { V = await traeVisor(); } catch (e) {}
      if (V) return V.pdf(blob, filename);
    }
    // In-app WebViews on iOS/Android often silently drop <a download> blobs; prefer Web Share API with files
    if (IS_IN_APP && navigator.canShare && typeof File !== "undefined") {
      try {
        var f = new File([blob], filename, { type: blob.type || "application/octet-stream" });
        if (navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: filename });
          return true;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return false;
      }
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { URL.revokeObjectURL(url); } catch (e) {}
      try { a.remove(); } catch (e) {}
    }, 2000);
    if (IS_IN_APP) {
      notifyInAppFallback();
      return false;
    }
    return true;
  }

  window.BivecDownload = {
    isInApp: IS_IN_APP,
    isAndroid: IS_ANDROID,
    isIOS: IS_IOS,
    buildChromeIntent: buildChromeIntent,
    revealWebviewBanner: revealWebviewBanner,
    smartDownload: smartDownload,
    traeVisor: traeVisor
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWebviewBanner);
  } else {
    initWebviewBanner();
  }
})();

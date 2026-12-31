/* BIVEC Open Lab — Smart WebView Detection & Mobile-Safe Download Helper (0 PII · v29.9) */
(function () {
  var UA = navigator.userAgent || "";
  var IS_IN_APP = /FBAN|FBAV|Instagram|WhatsApp|BytedanceWebview|musical_ly|TikTok|LinkedInApp|Reddit|Line\/|; wv\)/i.test(UA);
  var IS_ANDROID = /Android/i.test(UA);
  var IS_IOS = /iPhone|iPad|iPod/i.test(UA);

  function buildChromeIntent(url) {
    try {
      var u = new URL(url || window.location.href);
      return "intent://" + u.host + u.pathname + u.search + u.hash + "#Intent;scheme=" + u.protocol.replace(":", "") + ";package=com.android.chrome;end";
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
      btn.textContent = ok ? "Enlace copiado" : "Copia desde arriba";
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
    if (!bar) return;
    bar.hidden = false;
    bar.removeAttribute("hidden");
    bar.style.display = "block";
    bar.classList.add("show");
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Abrir en navegador externo");

    if (!bar.dataset.intentWired) {
      bar.dataset.intentWired = "1";
      bar.innerHTML = "";

      var row = document.createElement("div");
      row.style.cssText = "max-width:720px;margin:0 auto;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0.45rem 0.6rem;";

      var msg = document.createElement("span");
      msg.style.cssText = "font-size:0.8rem;line-height:1.4;color:#78350F;";
      msg.innerHTML = IS_ANDROID
        ? "Estás en el navegador interno de WhatsApp/Instagram. Ábrelo en <strong>Chrome</strong> para guardar tu PDF sin bloqueos."
        : (IS_IOS
          ? "Estás dentro de WhatsApp/Instagram. Copia el enlace y ábrelo en <strong>Safari</strong> (o toca ⋯ → Abrir en navegador)."
          : "Estás en un navegador interno. Ábrelo en <strong>Chrome o Safari</strong> para descargar tu informe sin bloqueos.");
      row.appendChild(msg);

      var acts = document.createElement("span");
      acts.style.cssText = "display:inline-flex;align-items:center;gap:0.4rem;flex-wrap:wrap;";

      if (IS_ANDROID) {
        var chromeBtn = document.createElement("a");
        chromeBtn.href = buildChromeIntent(window.location.href);
        chromeBtn.textContent = "Abrir en Chrome ↗";
        chromeBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:0.22rem 0.72rem;border-radius:7px;background:#142B47;color:#FFFFFF;font-weight:600;text-decoration:none;font-size:0.78rem;";
        acts.appendChild(chromeBtn);
      }

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = IS_IOS ? "Copiar enlace para Safari" : "Copiar enlace";
      copyBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:0.22rem 0.68rem;border-radius:7px;background:#FFFFFF;color:#142B47;border:1px solid #CBD5E1;font:inherit;font-weight:600;font-size:0.77rem;cursor:pointer;";
      copyBtn.addEventListener("click", function () { copyCurrentUrl(copyBtn); });
      acts.appendChild(copyBtn);

      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Cerrar aviso de navegador interno");
      closeBtn.textContent = "×";
      closeBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;background:transparent;color:#78350F;border:1px solid rgba(120,53,15,0.25);font:inherit;font-size:1rem;line-height:1;cursor:pointer;";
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
    if (t) {
      t.textContent = IS_ANDROID
        ? "Si WhatsApp/Instagram bloquea la descarga, toca «Abrir en Chrome» arriba."
        : "Si WhatsApp/Instagram bloquea la descarga, copia el enlace arriba y ábrelo en Safari.";
      t.classList.add("show");
      setTimeout(function () { t.classList.remove("show"); }, 4800);
    }
  }

  /** Todo PDF se ve antes de bajar. Si el visor no carga, se descarga como siempre. */
  var visor;
  function traeVisor() {
    if (window.BivecVisor) return Promise.resolve(window.BivecVisor);
    return visor = visor || new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = "/shared/bivec-visor.js?v=20261230v449"; s.onload = function () { ok(window.BivecVisor); }; s.onerror = function () { visor = null; mal(new Error("visor")); }; document.head.appendChild(s); });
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

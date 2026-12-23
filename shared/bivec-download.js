/* BIVEC Open Lab — Smart WebView Detection & Mobile-Safe Download Helper (0 PII) */
(function () {
  var UA = navigator.userAgent || "";
  var IS_IN_APP = /FBAN|FBAV|Instagram|WhatsApp|BytedanceWebview|musical_ly|TikTok|LinkedInApp|Reddit|Line\/|; wv\)/i.test(UA);
  var IS_ANDROID = /Android/i.test(UA);

  function buildChromeIntent(url) {
    try {
      var u = new URL(url || window.location.href);
      return "intent://" + u.host + u.pathname + u.search + u.hash + "#Intent;scheme=" + u.protocol.replace(":", "") + ";package=com.android.chrome;end";
    } catch (e) {
      return url || window.location.href;
    }
  }

  function revealWebviewBanner(forceShow) {
    if (!IS_IN_APP) return;
    if (!forceShow) {
      var sp = new URLSearchParams(window.location.search);
      if (sp.get("estudio") && !sp.get("panel")) return;
    }
    var bar = document.getElementById("webviewBar");
    if (!bar) return;
    bar.style.display = "block";
    if (IS_ANDROID && !bar.dataset.intentWired) {
      bar.dataset.intentWired = "1";
      var btn = document.createElement("a");
      btn.href = buildChromeIntent(window.location.href);
      btn.textContent = "Abrir en Chrome ↗";
      btn.style.cssText = "display:inline-block;margin-left:0.55rem;padding:0.18rem 0.58rem;border-radius:6px;background:#142B47;color:#fff;font-weight:600;text-decoration:none;font-size:0.76rem;";
      bar.appendChild(btn);
    }
  }

  function initWebviewBanner() {
    revealWebviewBanner(false);
  }

  function notifyInAppFallback() {
    revealWebviewBanner(true);
    var t = document.getElementById("bivecToast") || document.getElementById("toast");
    if (t) {
      t.textContent = "Si WhatsApp/Instagram bloquea la descarga, toca «Abrir en Chrome» arriba.";
      t.classList.add("show");
      setTimeout(function () { t.classList.remove("show"); }, 4800);
    }
  }

  async function smartDownload(blob, filename) {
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
    buildChromeIntent: buildChromeIntent,
    revealWebviewBanner: revealWebviewBanner,
    smartDownload: smartDownload
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWebviewBanner);
  } else {
    initWebviewBanner();
  }
})();

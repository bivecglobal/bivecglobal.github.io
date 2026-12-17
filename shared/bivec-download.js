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

  function initWebviewBanner() {
    if (!IS_IN_APP) return;
    var sp = new URLSearchParams(window.location.search);
    // Do not distract blind group participants while answering
    if (sp.get("estudio") && !sp.get("panel")) return;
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
    }, 1500);
    return true;
  }

  window.BivecDownload = {
    isInApp: IS_IN_APP,
    isAndroid: IS_ANDROID,
    buildChromeIntent: buildChromeIntent,
    smartDownload: smartDownload
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWebviewBanner);
  } else {
    initWebviewBanner();
  }
})();

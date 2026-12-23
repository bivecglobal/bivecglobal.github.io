/* BIVEC Open Lab — Unified PDF Reader (PC vertical lazy scroll + Mobile 1-finger horizontal swipe with zoom guard) */
(function (global) {
  "use strict";

  var activeState = null;

  function isDesktopMode() {
    return (global.innerWidth || 1024) >= 768;
  }

  function isZoomed(pvBody) {
    if (global.visualViewport && Number(global.visualViewport.scale || 1) > 1.05) return true;
    if (pvBody && pvBody.scrollWidth > pvBody.clientWidth + 8) return true;
    return false;
  }

  function unmount() {
    if (!activeState) return;
    if (activeState.observer) {
      try { activeState.observer.disconnect(); } catch (e) {}
    }
    if (activeState.cleanupListeners) {
      try { activeState.cleanupListeners(); } catch (e) {}
    }
    activeState = null;
  }

  async function renderSingleCanvas(st, num) {
    if (!st || !st.pdfDoc || st.rendering) return;
    st.rendering = true;
    try {
      var page = await st.pdfDoc.getPage(num);
      var cv = st.pvContent.querySelector("#pdfCanvas");
      if (!cv) return;
      var ctx = cv.getContext("2d");
      var w = Math.min(780, Math.max(280, (st.pvBody.clientWidth || 360) - 24));
      var un = page.getViewport({ scale: 1 });
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      var scale = Math.min(1.85, w / un.width);
      var vp = page.getViewport({ scale: scale * dpr });
      cv.width = vp.width;
      cv.height = vp.height;
      cv.style.width = Math.round(un.width * scale) + "px";
      cv.style.height = Math.round(un.height * scale) + "px";
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      st.pageNum = num;
      updateBar(st);
      st.pvBody.scrollTop = 0;
    } finally {
      st.rendering = false;
    }
  }

  async function renderStackPage(st, num, cv) {
    if (!st || !st.pdfDoc || !cv || cv.dataset.rendered === "1" || cv.dataset.rendering === "1") return;
    cv.dataset.rendering = "1";
    try {
      var page = await st.pdfDoc.getPage(num);
      var w = Math.min(820, Math.max(320, (st.pvBody.clientWidth || 780) - 48));
      var un = page.getViewport({ scale: 1 });
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      var scale = Math.min(1.85, w / un.width);
      var vp = page.getViewport({ scale: scale * dpr });
      cv.width = vp.width;
      cv.height = vp.height;
      cv.style.width = Math.round(un.width * scale) + "px";
      cv.style.height = Math.round(un.height * scale) + "px";
      var ctx = cv.getContext("2d");
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      cv.dataset.rendered = "1";
    } catch (e) {
      // ignore cancelled render on unmount
    } finally {
      cv.dataset.rendering = "0";
    }
  }

  function updateBar(st) {
    if (!st || !st.pdfDoc) return;
    var n = st.pdfDoc.numPages;
    if (st.pageInfo) {
      st.pageInfo.textContent = st.mode === "desktop"
        ? ("Página " + st.pageNum + " de " + n + " · Desplaza hacia abajo")
        : ("Página " + st.pageNum + " de " + n + " · Desliza lateralmente");
    }
    if (st.prevBtn) st.prevBtn.disabled = st.pageNum <= 1;
    if (st.nextBtn) st.nextBtn.disabled = st.pageNum >= n;
  }

  function step(delta) {
    var st = activeState;
    if (!st || !st.pdfDoc) return;
    var target = st.pageNum + delta;
    if (target < 1 || target > st.pdfDoc.numPages) return;
    if (st.mode === "desktop") {
      var wrap = st.pvContent.querySelector('.bvc-pdf-slot[data-page="' + target + '"]');
      if (wrap) {
        st.pageNum = target;
        updateBar(st);
        wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    renderSingleCanvas(st, target);
  }

  async function mount(opts) {
    unmount();
    if (!opts || !opts.pdfDoc || !opts.pvBody || !opts.pvContent) return;
    var st = {
      pdfDoc: opts.pdfDoc,
      pvBody: opts.pvBody,
      pvContent: opts.pvContent,
      pdfBar: opts.pdfBar || null,
      pageInfo: opts.pageInfo || null,
      prevBtn: opts.prevBtn || null,
      nextBtn: opts.nextBtn || null,
      pageNum: 1,
      rendering: false,
      mode: isDesktopMode() ? "desktop" : "mobile",
      observer: null,
      cleanupListeners: null
    };
    activeState = st;
    if (st.pdfBar) st.pdfBar.classList.add("show");

    if (st.mode === "desktop") {
      // Vertical continuous lazy-rendered stack on PC (>= 768px)
      var p1 = await st.pdfDoc.getPage(1);
      var un1 = p1.getViewport({ scale: 1 });
      var wBox = Math.min(820, Math.max(320, (st.pvBody.clientWidth || 780) - 48));
      var ratio = un1.height / (un1.width || 1);
      var estH = Math.round(wBox * ratio);
      var slotsHtml = ['<div class="pdf-pages" style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:6px 0 18px;">'];
      for (var i = 1; i <= st.pdfDoc.numPages; i++) {
        slotsHtml.push(
          '<div class="bvc-pdf-slot" data-page="' + i + '" style="position:relative;background:#fff;box-shadow:0 4px 14px rgba(15,23,42,0.12);border-radius:4px;overflow:hidden;min-height:' + Math.min(estH, 920) + 'px;display:flex;align-items:center;justify-content:center;">'
          + '<canvas class="bvc-pdf-page" data-page="' + i + '" style="display:block;max-width:100%;height:auto;"></canvas>'
          + '<span style="position:absolute;right:10px;bottom:8px;font-size:11px;font-weight:600;color:#64748B;background:rgba(255,255,255,0.86);padding:2px 7px;border-radius:999px;border:1px solid #E2E8F0;pointer-events:none;">' + i + ' / ' + st.pdfDoc.numPages + '</span>'
          + '</div>'
        );
      }
      slotsHtml.push("</div>");
      st.pvContent.innerHTML = slotsHtml.join("");
      st.pvBody.scrollTop = 0;

      var canvases = Array.prototype.slice.call(st.pvContent.querySelectorAll(".bvc-pdf-page"));
      if (typeof IntersectionObserver !== "undefined") {
        st.observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (ent) {
            if (ent.isIntersecting) {
              var pg = parseInt(ent.target.getAttribute("data-page"), 10);
              if (pg) renderStackPage(st, pg, ent.target);
            }
          });
        }, { root: st.pvBody, rootMargin: "700px 0px", threshold: 0.01 });
        canvases.forEach(function (cv) { st.observer.observe(cv); });
      }
      // Eagerly render page 1 and 2 for instant visual feedback
      if (canvases[0]) await renderStackPage(st, 1, canvases[0]);
      if (canvases[1]) renderStackPage(st, 2, canvases[1]);

      var onScroll = function () {
        if (!activeState || activeState !== st) return;
        var slots = st.pvContent.querySelectorAll(".bvc-pdf-slot");
        var topRef = st.pvBody.getBoundingClientRect().top + 80;
        var cur = 1;
        for (var k = 0; k < slots.length; k++) {
          if (slots[k].getBoundingClientRect().top <= topRef) cur = k + 1;
          else break;
        }
        if (cur !== st.pageNum) {
          st.pageNum = cur;
          updateBar(st);
        }
      };
      st.pvBody.addEventListener("scroll", onScroll, { passive: true });
      st.cleanupListeners = function () {
        st.pvBody.removeEventListener("scroll", onScroll);
      };
      updateBar(st);
      return;
    }

    // Mobile (< 768px): 1-page horizontal swipe with strict zoom & multi-touch guard
    st.pvContent.innerHTML = '<div class="pdf-pages" style="display:flex;flex-direction:column;align-items:center;"><canvas id="pdfCanvas" style="display:block;max-width:100%;height:auto;background:#fff;box-shadow:0 4px 14px rgba(15,23,42,0.12);border-radius:4px;"></canvas></div>';
    var sw = null, lastSw = 0;
    var onTS = function (e) {
      if (e.touches && e.touches.length === 1 && !isZoomed(st.pvBody)) {
        sw = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      } else { sw = null; }
    };
    var onTC = function () { sw = null; };
    var onTE = function (e) {
      if (!sw || !e.changedTouches || e.changedTouches.length !== 1 || isZoomed(st.pvBody)) { sw = null; return; }
      var dx = e.changedTouches[0].clientX - sw.x;
      var dy = Math.abs(e.changedTouches[0].clientY - sw.y);
      sw = null;
      if (Math.abs(dx) > 45 && dy < 65 && Math.abs(dx) > dy * 1.2) {
        lastSw = Date.now();
        step(dx < 0 ? 1 : -1);
      }
    };
    var onClk = function (e) {
      if (!st.pdfDoc || st.pdfDoc.numPages <= 1 || Date.now() - lastSw < 380 || isZoomed(st.pvBody)) return;
      var cv = e.target.closest("#pdfCanvas");
      if (!cv) return;
      var r = cv.getBoundingClientRect();
      var rel = (e.clientX - r.left) / (r.width || 1);
      if (rel >= 0.65) step(1);
      else if (rel <= 0.35) step(-1);
    };
    st.pvBody.addEventListener("touchstart", onTS, { passive: true });
    st.pvBody.addEventListener("touchcancel", onTC, { passive: true });
    st.pvBody.addEventListener("touchend", onTE, { passive: true });
    st.pvBody.addEventListener("click", onClk);
    st.cleanupListeners = function () {
      st.pvBody.removeEventListener("touchstart", onTS);
      st.pvBody.removeEventListener("touchcancel", onTC);
      st.pvBody.removeEventListener("touchend", onTE);
      st.pvBody.removeEventListener("click", onClk);
    };
    await renderSingleCanvas(st, 1);
  }

  global.BivecPdfReader = {
    mount: mount,
    step: step,
    unmount: unmount
  };
})(window);

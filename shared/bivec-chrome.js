/* BIVEC Open Lab — Unified Header Dropdowns, Auth CTA & Mobile Drawer Controller */
(function () {
  if (window.__bivecChromeInit) return;
  window.__bivecChromeInit = true;

  // 1. Update Account CTA when session exists
  try {
    if (localStorage.getItem("bivec:session")) {
      var b = document.getElementById("navAccountBtn");
      if (b) {
        b.classList.add("signed");
        b.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg><span>Mi cuenta</span>';
      }
      var mb = document.getElementById("bvcMobAcctBtn");
      if (mb) mb.textContent = "Ir a Mi cuenta";
    }
  } catch (e) {}

  // 2. Desktop accessible dropdowns (hover on pointer:fine + click + keyboard)
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".bvc-nav-item[data-dd]"));
  var closeTimer = null;
  function closeAllDd(except) {
    navItems.forEach(function (it) {
      if (it === except) return;
      it.classList.remove("is-open");
      var tr = it.querySelector(".bvc-nav-trigger");
      if (tr) tr.setAttribute("aria-expanded", "false");
    });
  }
  navItems.forEach(function (it) {
    var tr = it.querySelector(".bvc-nav-trigger");
    if (!tr) return;
    tr.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var willOpen = !it.classList.contains("is-open");
      closeAllDd(willOpen ? it : null);
      it.classList.toggle("is-open", willOpen);
      tr.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    it.addEventListener("mouseenter", function () {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      closeAllDd(it);
      it.classList.add("is-open");
      tr.setAttribute("aria-expanded", "true");
    });
    it.addEventListener("mouseleave", function () {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      closeTimer = setTimeout(function () {
        it.classList.remove("is-open");
        tr.setAttribute("aria-expanded", "false");
      }, 140);
    });
  });
  document.addEventListener("click", function (ev) {
    if (!ev.target || !ev.target.closest || !ev.target.closest(".bvc-nav-item[data-dd]")) {
      closeAllDd(null);
    }
  });

  // 3. Mobile 3-section drawer with history-back & Escape handling
  var btn = document.getElementById("mobMenuBtn");
  var drw = document.getElementById("bvcMobDrawer");
  var bg = document.getElementById("bvcMobBackdrop");
  if (!btn || !drw || !bg) return;

  var drwHist = false;
  var drwIgn = false;
  function setOpen(on, fromPop) {
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Cerrar menú" : "Abrir menú");
    drw.hidden = !on;
    bg.hidden = !on;
    document.body.style.overflow = on ? "hidden" : "";
    if (on && !drwHist) {
      try { history.pushState({ bvcMobMenu: true }, ""); drwHist = true; } catch (e) {}
    } else if (!on && drwHist) {
      drwHist = false;
      if (!fromPop && history.state && history.state.bvcMobMenu) {
        drwIgn = true;
        try { history.back(); } catch (e) { drwIgn = false; }
      }
    }
  }
  window.addEventListener("popstate", function () {
    if (drwIgn) { drwIgn = false; return; }
    if (!drw.hidden) setOpen(false, true);
  });
  btn.addEventListener("click", function () { setOpen(drw.hidden); });
  bg.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllDd(null);
      if (!drw.hidden) setOpen(false);
    }
  });
  var mobAccs = Array.prototype.slice.call(drw.querySelectorAll(".bvc-mob-acc"));
  mobAccs.forEach(function (acc) {
    acc.addEventListener("toggle", function () {
      if (!acc.open) return;
      mobAccs.forEach(function (o) { if (o !== acc && o.open) o.open = false; });
    });
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && !drw.hidden) setOpen(false);
  });
})();

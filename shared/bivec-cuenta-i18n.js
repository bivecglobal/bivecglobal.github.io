/* Mi cuenta en inglés, portugués y francés: sesión, plan, logos y contraseña. Los textos vienen en window.BVC_CTA. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, T = window.BVC_CTA || {}, API = "https://api.somosbivec.com", K = "bivec:session";
  function dentro() { try { return !!localStorage.getItem(K); } catch (e) { return false; } }
  function aviso(t, mal) { var a = $("ctaAviso"); a.textContent = t || ""; a.style.color = mal ? "#B42318" : ""; }
  function auth(f) { if (window.BivecAuth) return f(window.BivecAuth); var s = document.createElement("script"); s.src = "/shared/bivec-auth.js?v=20270101v483"; s.onload = function () { f(window.BivecAuth); }; document.head.appendChild(s); }
  function logos() { if (window.BivecLogos) window.BivecLogos.pinta($("ctaLista"), { aviso: aviso, soloLista: true }); }
  function mountSavedReports() {
    try {
      var raw = localStorage.getItem("bivec:saved_reports_v1");
      if (!raw || raw === "[]") { var ex = $("ctaSavedReports"); if (ex) { ex.innerHTML = ""; ex.hidden = true; } return; }
      var host = $("ctaSavedReports");
      if (!host) {
        var ref = $("ctaLogos");
        if (!ref || !ref.parentNode) return;
        host = document.createElement("div"); host.id = "ctaSavedReports"; host.hidden = true;
        ref.parentNode.insertBefore(host, ref);
      }
      var run = function () { if (window.BivecInforme && window.BivecInforme.montarGuardados) window.BivecInforme.montarGuardados(host, { todos: true }); };
      if (window.BivecInforme) return run();
      var loadJs = function (src, cb) { var s = document.createElement("script"); s.src = src; s.onload = cb; document.head.appendChild(s); };
      var lang2 = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
      var loadMain = function () { loadJs("/shared/bivec-informe.js?v=20270101v483", run); };
      if ((lang2 === "en" || lang2 === "fr") && !window.BIVEC_INFORME_I18N) loadJs("/shared/bivec-informe-i18n.js?v=20270101v483", loadMain);
      else loadMain();
    } catch (e) {}
  }
  // Si la cuenta no carga, se dice y se puede reintentar. Antes se quedaba en "Cargando" para siempre.
  var F = { en: ["We couldn’t load your account", "Check your connection and try again. You are still signed in.", "Try again"], pt: ["Não conseguimos carregar sua conta", "Confira sua conexão e tente de novo. Sua sessão continua aberta.", "Tentar de novo"], fr: ["Votre compte n’a pas pu se charger", "Vérifiez votre connexion et réessayez. Vous restez connecté.", "Réessayer"] }[(document.documentElement.lang || "en").slice(0, 2)] || [];
  var cargando = $("ctaNombre").textContent;
  function falla() {
    $("ctaNombre").textContent = F[0]; $("ctaPlan").textContent = "—"; var c = $("ctaCorreo"); c.setAttribute("role", "status"); c.textContent = F[1] + " ";
    var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.style.cssText = "display:flex;margin-top:.8rem"; b.textContent = F[2]; b.onclick = function () { $("ctaNombre").textContent = cargando; c.textContent = ""; $("ctaPlan").textContent = "…"; pinta(); }; c.appendChild(b);
  }
  function pinta() {
    mountSavedReports();
    var d = dentro(); $("ctaFuera").hidden = d; $("ctaDentro").hidden = !d; $("forgot").hidden = d; logos(); if (!d) return;
    auth(function (A) { A.me().then(function (m) {
      if (!m || !m.user) { if (!dentro()) pinta(); else falla(); return; }
      $("ctaNombre").textContent = m.user.name || m.user.email; $("ctaCorreo").textContent = m.user.email || "";
      $("ctaPlan").textContent = (m.workspaces || []).some(function (w) { return w && /^(pro|institutional|enterprise)$/i.test(w.plan || ""); }) ? T.pro : T.gratis;
    }).catch(falla); });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-entra]"); if (b) auth(function (A) { A.open({ mode: b.dataset.entra, onSuccess: pinta }); }); });
  $("ctaSalir").addEventListener("click", function () { auth(function (A) { Promise.resolve(A.logout()).then(pinta, pinta); }); });
  $("ctaArchivo").addEventListener("change", function () {
    var f = this.files[0], yo = this; if (!f) return; if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return aviso(T.forma, true);
    var r = new FileReader(); r.onload = function () { window.BivecLogos.guarda(r.result, f.name.replace(/\.[^.]+$/, "")).then(function () { aviso(T.guardado); logos(); }, function (x) { aviso(x.message, true); }); yo.value = ""; }; r.readAsDataURL(f);
  });
  $("ctaOlvido").addEventListener("submit", function (e) {
    e.preventDefault(); var b = this.querySelector("button"), m = $("ctaOlvidoMsg"); b.disabled = true; m.textContent = "";
    fetch(API + "/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: this.querySelector("input").value.trim() }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (r.ok && d.email_configured === false) m.innerHTML = T.manual + ' <a href="mailto:lab@somosbivec.com">lab@somosbivec.com</a>'; else m.textContent = r.ok ? T.enviado : T.error; }); }, function () { m.textContent = T.error; }).then(function () { b.disabled = false; });
  });
  window.addEventListener("storage", pinta); window.addEventListener("bivec:auth-change", pinta);
  if (window.BivecLogos) pinta(); else window.addEventListener("load", pinta);
  if (location.hash === "#forgot") $("forgot").scrollIntoView();
})();

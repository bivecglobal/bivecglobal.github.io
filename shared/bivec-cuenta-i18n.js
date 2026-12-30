/* Mi cuenta en inglés, portugués y francés: sesión, plan, logos y contraseña. Los textos vienen en window.BVC_CTA. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, T = window.BVC_CTA || {}, API = "https://api.somosbivec.com", K = "bivec:session";
  function dentro() { try { return !!localStorage.getItem(K); } catch (e) { return false; } }
  function aviso(t, mal) { var a = $("ctaAviso"); a.textContent = t || ""; a.style.color = mal ? "#B42318" : ""; }
  function auth(f) { if (window.BivecAuth) return f(window.BivecAuth); var s = document.createElement("script"); s.src = "/shared/bivec-auth.js?v=20261230v420"; s.onload = function () { f(window.BivecAuth); }; document.head.appendChild(s); }
  function logos() { if (window.BivecLogos) window.BivecLogos.pinta($("ctaLista"), { aviso: aviso, soloLista: true }); }
  function pinta() {
    var d = dentro(); $("ctaFuera").hidden = d; $("ctaDentro").hidden = !d; $("forgot").hidden = d; logos(); if (!d) return;
    auth(function (A) { A.me().then(function (m) {
      if (!m || !m.user) { if (!dentro()) pinta(); return; }
      $("ctaNombre").textContent = m.user.name || m.user.email; $("ctaCorreo").textContent = m.user.email || "";
      $("ctaPlan").textContent = (m.workspaces || []).some(function (w) { return w && /^(pro|institutional|enterprise)$/i.test(w.plan || ""); }) ? T.pro : T.gratis;
    }).catch(function () { $("ctaPlan").textContent = "—"; }); });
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

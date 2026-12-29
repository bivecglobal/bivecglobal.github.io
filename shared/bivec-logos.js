/* BIVEC · Mis logos. Con sesión se guardan en la cuenta; sin sesión, solo en este navegador.
     BivecLogos.lista() · guarda(dataUrl, nombre) · borra(id) · enCuenta() · pinta(caja, { alUsar, aviso }) */
(function (w, d) {
  "use strict";
  if (w.BivecLogos) return;
  var K = "bivec:logos", URL_ = "/api/mi/logos", MAX = 12;
  function tok() { try { return localStorage.getItem("bivec:session") || ""; } catch (e) { return ""; } }
  function local() { try { var l = JSON.parse(localStorage.getItem(K) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  async function pide(m, q, b) {
    var r = await fetch(URL_ + (q || ""), { method: m, headers: Object.assign({ Authorization: "Bearer " + tok() }, b ? { "Content-Type": "application/json" } : {}), body: b ? JSON.stringify(b) : undefined, cache: "no-store" }), x = await r.json().catch(function () { return {}; });
    if (!r.ok || !x.ok) throw new Error(x.error || "No se pudo conectar con tu cuenta."); return x;
  }
  /** 700 px alcanza para imprimir; más grande solo pesa. */
  function achica(u) { return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { var ks = [700, 480, 320], o = ""; for (var n = 0; n < ks.length; n++) { var k = Math.min(1, ks[n] / i.width, ks[n] / i.height), c = d.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); o = c.toDataURL("image/png"); if (o.length <= 390000) return ok(o); } mal(new Error("Ese logo pesa demasiado.")); }; i.onerror = function () { mal(new Error("No se pudo leer esa imagen.")); }; i.src = u; }); }
  async function lista() { return tok() ? (await pide("GET")).logos : local(); }
  async function guarda(u, nombre) {
    u = await achica(u); if (tok()) { await pide("POST", "", { data: u, name: nombre || "" }); return true; }
    var l = local().filter(function (x) { return x.data !== u; }); if (l.length >= MAX) throw new Error("Ya tienes " + MAX + " logos guardados. Borra uno para agregar otro.");
    l.unshift({ id: "l" + Date.now().toString(36), name: nombre || "", data: u });
    try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) { throw new Error("Este navegador no tiene espacio. Inicia sesión para guardarlo en tu cuenta."); } return false;
  }
  async function borra(id) { if (tok()) return pide("DELETE", "?id=" + encodeURIComponent(id)); localStorage.setItem(K, JSON.stringify(local().filter(function (x) { return x.id !== id; }))); }

  var CSS = ".bvl{margin:0 0 14px;font-family:inherit}.bvl h4{margin:0 0 3px;font-size:14.5px;font-weight:600;color:#142B47}.bvl p{margin:0 0 8px;font-size:13.5px;line-height:1.4;color:#475569}.bvl ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.bvl li{border:1px solid #D3DBE5;border-radius:10px;overflow:hidden;background:#fff}.bvl .u{display:flex!important;align-items:center;justify-content:center;width:100%;height:66px;min-height:66px!important;padding:8px!important;border:0!important;border-radius:0!important;background:#fff!important;cursor:pointer}.bvl .u img{max-width:100%;max-height:50px;object-fit:contain}.bvl .x{width:100%;min-height:44px!important;padding:0 6px!important;border:0!important;border-top:1px solid #E5EAF1!important;border-radius:0!important;background:#F8FAFC!important;color:#475569!important;font:500 13.5px/1.2 inherit;font-family:inherit!important;cursor:pointer}.bvl .x.si{background:#B91C1C!important;color:#fff!important}.bvl button:focus-visible{outline:3px solid #2563EB;outline-offset:-3px}";
  async function pinta(caja, o) {
    o = o || {}; if (!caja) return; if (!d.getElementById("bvlCss")) { var s = d.createElement("style"); s.id = "bvlCss"; s.textContent = CSS; d.head.appendChild(s); }
    var turno = caja._t = (caja._t || 0) + 1, L; try { L = await lista(); } catch (e) { if (turno === caja._t) caja.innerHTML = '<div class="bvl"><h4>Mis logos</h4><p>' + esc(e.message) + "</p></div>"; return; }
    if (turno !== caja._t) return;
    caja.innerHTML = '<div class="bvl"><h4>Mis logos</h4><p>' + (L.length ? "Toca uno para usarlo. " : "") + (tok() ? "Se guardan en tu cuenta" + (L.length ? "." : " cuando subes uno.") : 'Se guardan en este navegador. <a href="/app/" target="_blank" rel="noopener">Inicia sesión</a> para tenerlos en tu cuenta.') + "</p>" + (L.length ? "<ul>" + L.map(function (x, i) { var n = esc(x.name || "Logo " + (L.length - i)); return '<li><button type="button" class="u" data-u="' + i + '" aria-label="Usar ' + n + '"><img alt="' + n + '"></button><button type="button" class="x" data-x="' + i + '" aria-label="Borrar ' + n + '">Borrar</button></li>'; }).join("") + "</ul>" : "") + "</div>";
    caja.querySelectorAll(".u img").forEach(function (g, i) { if (/^data:image\/(png|jpeg|webp);base64,/.test(L[i].data)) g.src = L[i].data; });
    caja.onclick = async function (e) {
      var b = e.target.closest("button"); if (!b) return; e.stopPropagation();
      if (b.dataset.u != null) { if (o.alUsar) o.alUsar(L[+b.dataset.u].data); return; }
      if (b.dataset.x != null) { if (!b.classList.contains("si")) { b.classList.add("si"); b.textContent = "¿Borrar?"; setTimeout(function () { if (b.isConnected) { b.classList.remove("si"); b.textContent = "Borrar"; } }, 3500); return; } b.disabled = true; try { await borra(L[+b.dataset.x].id); } catch (x) { if (o.aviso) o.aviso(x.message, true); } pinta(caja, o); }
    };
  }
  w.BivecLogos = { lista: lista, guarda: guarda, borra: borra, enCuenta: function () { return !!tok(); }, pinta: pinta };
})(window, document);

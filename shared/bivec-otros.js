/* BIVEC: al terminar un test, cómo aplicarlo a otra persona o a un grupo. Igual en todos los tests en español con panel.
   <bivec-otros></bivec-otros> dibuja la tarjeta. Cada botón abre otra pestaña (?aplicar=uno o ?aplicar=grupo) y no toca el resultado que se está viendo.
   No aparece a quien responde por invitación ni dentro del panel. */
(function (w, d) {
  "use strict";
  var q = new URLSearchParams(location.search), mide = function (e) { try { w.BivecOps.trackOnce(e); } catch (x) {} };
  var CSS = "bivec-otros{display:block}.bvo{border:1px solid var(--line,#DAE1EA);border-radius:12px;background:var(--card,#fff);padding:1rem 1.15rem;margin:0 0 1.1rem}.bvo h3{margin:0 0 .3rem;font-size:1rem;color:var(--ink,#0F172A)}.bvo p{margin:0 0 .75rem;font-size:.88rem;line-height:1.5;color:var(--muted,#475569)}.bvo div{display:flex;flex-wrap:wrap;gap:.55rem}.bvo div a{flex:1 1 170px;display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.4rem 1rem;border-radius:11px;border:1px solid #142B47;color:#142B47;background:#fff;font-weight:600;font-size:.93rem;text-decoration:none}.bvo div a:first-child{background:#142B47;color:#fff}.bvo a:focus-visible{outline:3px solid #2563EB;outline-offset:2px}.bvo .bvo-vol{margin:.8rem 0 0;padding-top:.65rem;border-top:1px dashed var(--line,#DAE1EA);font-size:.83rem;line-height:1.45;color:var(--muted,#475569)}.bvo .bvo-vol a{color:#0F766E;font-weight:600;text-decoration:underline;text-underline-offset:2px}[data-theme=\"dark\"] .bvo .bvo-vol a{color:#5EEAD4}";
  if (w.customElements && !customElements.get("bivec-otros")) customElements.define("bivec-otros", class extends HTMLElement {
    connectedCallback() {
      if (q.get("estudio") || q.get("study") || q.get("panel")) { this.hidden = true; this.style.display = "none"; return; }
      if (!d.getElementById("bvoCss")) { var s = d.createElement("style"); s.id = "bvoCss"; s.textContent = CSS; d.head.appendChild(s); }
      var cta = false; try { cta = !!localStorage.getItem("bivec:session"); } catch (e) {}
      this.innerHTML = '<section class="bvo no-print"><h3>¿Quieres aplicarlo a alguien más?</h3><p>Le envías un enlace, responde en su celular y tú recibes su informe en un panel privado. ' + (cta ? "Queda en tu cuenta." : "No necesitas cuenta: el panel se guarda en este navegador.") + ' Tu resultado de ahora no se pierde.</p><div><a href="?aplicar=uno" target="_blank" rel="noopener nofollow">A una persona</a><a href="?aplicar=grupo" target="_blank" rel="noopener nofollow">A un grupo</a></div><p class="bvo-vol">¿Tienes 4 minutos? <a href="/voluntariado/?de=resultados" target="_blank" rel="noopener">Ayuda a evaluar la seguridad de IA en tu país</a> y recibe constancia verificable para LinkedIn.</p></section>';
      this.onclick = function (e) { var a = e.target.closest("a"); if (!a) return; var h = a.getAttribute("href") || ""; mide(/voluntariado/.test(h) ? "otros_vol" : /grupo/.test(h) ? "otros_grupo" : "otros_uno"); };
    }
  });
  // Responder sin saltos: la pregunta reserva el alto de la más larga y las respuestas quedan siempre en el mismo sitio.
  var medido = "";
  w.BivecAlto = function (textos) {
    var q = d.getElementById("qText"); if (!q || !q.clientWidth) return; q.classList.toggle("larga", q.textContent.length > 110);
    var k = q.clientWidth + "|" + textos.length + "|" + textos[0]; if (k === medido) return; medido = k;
    var c = q.cloneNode(false), m = 0; c.removeAttribute("id"); c.style.cssText = "position:absolute;visibility:hidden;min-height:0;margin:0;width:" + q.clientWidth + "px"; q.parentNode.appendChild(c);
    textos.forEach(function (t) { c.textContent = t; c.classList.toggle("larga", t.length > 110); m = Math.max(m, c.offsetHeight); }); c.remove(); q.style.minHeight = Math.min(Math.ceil(m), Math.round(innerHeight * .26)) + "px";
  };
  if (d.getElementById("qText")) { var sq = d.createElement("style"); sq.textContent = ".q-text.larga{font-size:1.06rem!important;line-height:1.36!important}.opt-btn:active,.phq-opt:active,.scale-opt:active{transform:none!important}@media(max-width:600px){.head-in:has(.h-mid:not(:empty)) #headerBrandLink span{display:none}}"; d.head.appendChild(sq); }
  // ?aplicar=uno|grupo: abre directamente ese formulario en la pantalla de inicio.
  var ap = q.get("aplicar");
  if (ap === "uno" || ap === "grupo") {
    var n = 0, t = setInterval(function () { var b = d.getElementById(ap === "uno" ? "btnOneToggle" : "btnGroupToggle"), p = d.getElementById(ap === "uno" ? "onePanel" : "groupPanel"); if (++n > 40) clearInterval(t); if (d.readyState !== "complete" || !b || !b.offsetParent || !p) return; clearInterval(t); if (!p.classList.contains("open")) b.click(); }, 150);
  }
})(window, document);

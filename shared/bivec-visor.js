/* BIVEC · Visor: se ve el documento completo, con lupa, antes de descargarlo. Sirve para PDF y para imágenes.
     BivecVisor.pdf(blob, "Informe.pdf", { versiones, alElegir })  -> promesa: true si se descargó
     BivecVisor.imagen(canvas, "Consentimiento")                   -> solo ampliar
   Todo se dibuja en el aparato: el documento no se envía a ningún lado. */
(function (w, d) {
  "use strict";
  var I = { en: { "Cerrar": "Close", "Versión": "Version", "Preparando la vista previa…": "Preparing the preview…", "Tamaño": "Size", "Alejar": "Zoom out", "Ampliar": "Zoom in", "Vista previa": "Preview", "Compartir": "Share", "Descargar PDF": "Download PDF", "Página ": "Page ", " de ": " of ", "No se pudo mostrar la vista previa en este navegador. Puedes descargar el archivo.": "This browser could not show the preview. You can download the file." },
    pt: { "Cerrar": "Fechar", "Versión": "Versão", "Preparando la vista previa…": "Preparando a pré-visualização…", "Tamaño": "Tamanho", "Alejar": "Afastar", "Ampliar": "Aproximar", "Vista previa": "Pré-visualização", "Compartir": "Compartilhar", "Descargar PDF": "Baixar PDF", "Página ": "Página ", " de ": " de ", "No se pudo mostrar la vista previa en este navegador. Puedes descargar el archivo.": "Este navegador não conseguiu mostrar a pré-visualização. Você pode baixar o arquivo." },
    fr: { "Cerrar": "Fermer", "Versión": "Version", "Preparando la vista previa…": "Préparation de l’aperçu…", "Tamaño": "Taille", "Alejar": "Réduire", "Ampliar": "Agrandir", "Vista previa": "Aperçu", "Compartir": "Partager", "Descargar PDF": "Télécharger le PDF", "Página ": "Page ", " de ": " sur ", "No se pudo mostrar la vista previa en este navegador. Puedes descargar el archivo.": "Ce navigateur n’a pas pu afficher l’aperçu. Vous pouvez télécharger le fichier." } };
  function T(x) { var l = I[(document.documentElement.lang || "").slice(0, 2)]; return l && l[x] || x; }
  if (w.BivecVisor) return;
  var CSS = ".bvz{position:fixed;inset:0;z-index:100000;background:#DFE5EC;display:flex;flex-direction:column;font:16px/1.4 Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1B2430;color-scheme:light}.bvz *{box-sizing:border-box}"
    + ".bvz-t,.bvz-p{flex:none;display:flex;align-items:center;gap:8px;background:#fff;padding:9px 12px}.bvz-t{border-bottom:1px solid #D3DBE5}.bvz-p{border-top:1px solid #D3DBE5;justify-content:center;padding-bottom:calc(9px + env(safe-area-inset-bottom,0px))}.bvz-t b{flex:1;min-width:0;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + ".bvz button{font:600 15px/1.2 inherit;font-family:inherit;font-size:15px;min-height:46px;padding:0 16px;border-radius:12px;border:1px solid #D3DBE5;background:#EEF3F8;color:#142B47;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}.bvz button.p{background:#142B47;border-color:#142B47;color:#fff}.bvz-p button{flex:1;max-width:300px}.bvz-p{flex-wrap:wrap}.bvz-n{flex:1 1 100%;margin:0;text-align:center;font-size:14.5px;line-height:1.4;color:#3A475C}.bvz button:disabled{opacity:.5;cursor:default}.bvz button:focus-visible{outline:3px solid #2563EB;outline-offset:2px}"
    + ".bvz-v{flex:none;display:flex;gap:4px;background:#fff;padding:0 12px 10px}.bvz-v button{flex:1;min-height:42px;font-size:14.5px;background:#fff}.bvz-v button[aria-pressed=true]{background:#142B47;color:#fff;border-color:#142B47}"
    + ".bvz-c{flex:1;min-height:0;overflow:auto;padding:14px 10px 84px;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}.bvz-h{margin:0 auto;display:grid;gap:14px}.bvz-h canvas,.bvz-h img{display:block;width:100%;height:auto;background:#fff;box-shadow:0 2px 12px #0f172a26}.bvz-m{text-align:center;color:#46536A;padding:60px 16px;margin:0}"
    + ".bvz-l{position:absolute;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;background:#fff;border-radius:14px;box-shadow:0 6px 22px #0f172a40;overflow:hidden}.bvz.sola .bvz-l{bottom:18px}.bvz.vende .bvz-l{bottom:calc(150px + env(safe-area-inset-bottom,0px))}.bvz-l button{border:0;border-radius:0;background:#fff;width:48px;padding:0}.bvz-l span{min-width:52px;text-align:center;font-size:14.5px;font-weight:600}@media print{.bvz{display:none}}";
  var LUPA = function (s) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M7.500 10.500h6' + (s ? "M10.500 7.500v6" : "") + '"/></svg>'; };
  var act = null, ign = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  function cierra(si, atras) {
    if (!act) return; var a = act; act = null; a.vivo = false; a.el.remove(); d.documentElement.style.overflow = a.ov;
    if (!atras && w.history.state && w.history.state.bvVisor) { ign = 1; setTimeout(function () { ign = 0; }, 900); w.history.back(); }
    if (a.foco && a.foco.focus) try { a.foco.focus({ preventScroll: true }); } catch (e) {}
    a.fin(!!si);
  }
  w.addEventListener("popstate", function (e) { if (ign) { ign = 0; e.stopImmediatePropagation(); return; } if (act) { e.stopImmediatePropagation(); cierra(false, true); } }, true);
  d.addEventListener("keydown", function (e) { if (!act) return; if (e.key === "Escape") { e.stopImmediatePropagation(); cierra(); } else if (e.key === "+" || e.key === "-") zoom(e.key === "+" ? 1 : -1); }, true);

  function zoom(s, fijo) {
    var a = act; if (!a) return; var c = a.el.querySelector(".bvz-c"), h = a.el.querySelector(".bvz-h"), antes = a.z;
    a.z = fijo || Math.max(.5, Math.min(4, Math.round((a.z + s * (a.z >= 2 ? .5 : .25)) * 100) / 100));
    var cx = (c.scrollLeft + c.clientWidth / 2) / antes, cy = (c.scrollTop + c.clientHeight / 2) / antes;
    h.style.width = Math.round(a.base * a.z) + "px"; a.el.querySelector(".bvz-l span").textContent = Math.round(a.z * 100) + " %";
    c.scrollLeft = cx * a.z - c.clientWidth / 2; c.scrollTop = cy * a.z - c.clientHeight / 2;
    clearTimeout(a.t); a.t = setTimeout(function () { nitido(a); }, 220);
  }
  function abre(titulo, botones, versiones) {
    if (act) cierra(false);
    if (!d.getElementById("bvzCss")) { var s = d.createElement("style"); s.id = "bvzCss"; s.textContent = CSS; d.head.appendChild(s); }
    var el = d.createElement("div"); el.className = "bvz no-print" + (botones ? "" : " sola"); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", titulo);
    el.innerHTML = '<div class="bvz-t"><b>' + esc(titulo) + '</b><button type="button" data-z="x">'+T("Cerrar")+'</button></div>' + (versiones ? '<div class="bvz-v" role="group" aria-label="'+T("Versión")+'">' + versiones.map(function (v, i) { return '<button type="button" data-ver="' + i + '" aria-pressed="' + (!i) + '">' + esc(v.t) + "</button>"; }).join("") + "</div>" : "")
      + '<div class="bvz-c" tabindex="0"><div class="bvz-h"><p class="bvz-m" role="status">'+T("Preparando la vista previa…")+'</p></div></div><div class="bvz-l" role="group" aria-label="'+T("Tamaño")+'"><button type="button" data-z="-" aria-label="'+T("Alejar")+'">' + LUPA(0) + '</button><span aria-live="polite">100 %</span><button type="button" data-z="+" aria-label="'+T("Ampliar")+'">' + LUPA(1) + "</button></div>" + (botones ? '<div class="bvz-p">' + botones + "</div>" : "");
    d.body.appendChild(el);
    var a = act = { el: el, z: 1, vivo: true, ov: d.documentElement.style.overflow, foco: d.activeElement, pag: [] };
    a.promesa = new Promise(function (ok) { a.fin = ok; }); d.documentElement.style.overflow = "hidden";
    try { w.history.pushState(Object.assign({}, w.history.state || {}, { bvVisor: 1 }), ""); } catch (e) {}
    var c = el.querySelector(".bvz-c"); a.base = Math.max(240, Math.min(860, (c.clientWidth || w.innerWidth) - 20)); el.querySelector(".bvz-h").style.width = a.base + "px";
    el.querySelector("[data-z=x]").focus();
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var z = b.dataset.z; if (z === "x") cierra(); else if (z === "+" || z === "-") zoom(z === "+" ? 1 : -1); });
    c.addEventListener("dblclick", function () { zoom(0, a.z > 1.2 ? 1 : 2); });
    // Pellizco: el gesto que la gente ya conoce del celular.
    var d0 = 0, z0 = 1, dist = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
    c.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { d0 = dist(e.touches); z0 = a.z; } }, { passive: true });
    c.addEventListener("touchmove", function (e) { if (e.touches.length === 2 && d0) { e.preventDefault(); zoom(0, Math.max(.5, Math.min(4, z0 * dist(e.touches) / d0))); } }, { passive: false });
    c.addEventListener("touchend", function () { d0 = 0; }, { passive: true });
    w.addEventListener("resize", function f() { if (!a.vivo) return w.removeEventListener("resize", f); a.base = Math.max(240, Math.min(860, (c.clientWidth || w.innerWidth) - 20)); zoom(0, a.z); });
    return a;
  }

  var espera;
  function pdfjs() {
    if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib);
    if (w.BivecLoadPdfJs) return w.BivecLoadPdfJs();
    espera = espera || new Promise(function (ok, mal) { var s = d.createElement("script"); s.src = "/shared/bivec-pdfjs.js?v=20261231v472"; s.onload = ok; s.onerror = function () { espera = null; mal(new Error("sin visor")); }; d.head.appendChild(s); });
    return espera.then(function () { return w.BivecLoadPdfJs(); });
  }
  /** Vuelve a dibujar las páginas a la vista con la nitidez del tamaño elegido. */
  async function nitido(a) {
    if (!a.vivo || !a.pag.length) return; var c = a.el.querySelector(".bvz-c").getBoundingClientRect(), quiere = Math.min(2600, a.base * a.z * Math.min(2, w.devicePixelRatio || 1)), turno = a.turno;
    for (var i = 0; i < a.pag.length; i++) {
      var p = a.pag[i], r = p.cv.getBoundingClientRect(); if (r.bottom < c.top - 400 || r.top > c.bottom + 400 || (p.w && p.w >= quiere * .95) || p.ocupa) continue;
      p.ocupa = true; var v0 = p.pg.getViewport({ scale: 1 }), v = p.pg.getViewport({ scale: quiere / v0.width }), k = d.createElement("canvas"); k.width = Math.round(v.width); k.height = Math.round(v.height);
      try { await p.pg.render({ canvasContext: k.getContext("2d"), viewport: v }).promise; if (!a.vivo || turno !== a.turno) return; p.cv.width = k.width; p.cv.height = k.height; p.cv.getContext("2d").drawImage(k, 0, 0); p.w = k.width; } catch (e) {} p.ocupa = false;
    }
  }
  async function pinta(a, blob) {
    var turno = a.turno = (a.turno || 0) + 1, L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise, h = a.el.querySelector(".bvz-h"), P = [];
    for (var i = 1; i <= doc.numPages; i++) { var pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 }), cv = d.createElement("canvas"); cv.width = 60; cv.height = Math.round(60 * v.height / v.width); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", T("Página ") + i + T(" de ") + doc.numPages); P.push({ pg: pg, cv: cv }); }
    if (!a.vivo || turno !== a.turno) return; h.innerHTML = ""; P.forEach(function (p) { h.appendChild(p.cv); }); a.pag = P; await nitido(a);
    var c = a.el.querySelector(".bvz-c"); if (!c.dataset.s) { c.dataset.s = 1; c.addEventListener("scroll", function () { clearTimeout(a.t); a.t = setTimeout(function () { nitido(a); }, 120); }, { passive: true }); }
  }

  function guarda(blob, nombre) {
    if (w.BivecDownload && w.BivecDownload.smartDownload) return w.BivecDownload.smartDownload(blob, nombre, { directo: true });
    var a = d.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); return Promise.resolve(true);
  }
  /** versiones: [{ t, blob() , muestra, boton, alTocar }]. La primera es la que se puede descargar tal cual. */
  function pdf(blob, nombre, o) {
    o = o || {}; var venta = o.venta, V = o.versiones && o.versiones.length > 1 ? o.versiones : null, sel = 0, listo = { 0: blob }, comparte = false;
    try { comparte = !!(navigator.canShare && navigator.canShare({ files: [new File([blob], nombre, { type: "application/pdf" })] })); } catch (e) {}
    var a = abre(o.titulo || T("Vista previa"), venta ? (venta.nota ? '<p class="bvz-n">' + esc(venta.nota) + "</p>" : "") + '<button type="button" class="p" data-z="baja">' + esc(venta.boton) + "</button>" : (comparte ? '<button type="button" data-z="comparte">'+T("Compartir")+'</button>' : "") + '<button type="button" class="p" data-z="baja">'+T("Descargar PDF")+'</button>', V), el = a.el, bb = el.querySelector("[data-z=baja]"), bc = el.querySelector("[data-z=comparte]");
    if (venta && venta.nota) el.classList.add("vende");
    var falla = function () { if (a.vivo) el.querySelector(".bvz-h").innerHTML = '<p class="bvz-m">'+T("No se pudo mostrar la vista previa en este navegador. Puedes descargar el archivo.")+'</p>'; };
    pinta(a, blob).catch(falla);
    el.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ver != null) {
        sel = +b.dataset.ver; Array.prototype.forEach.call(el.querySelectorAll("[data-ver]"), function (x, i) { x.setAttribute("aria-pressed", String(i === sel)); });
        var v = V[sel]; bb.textContent = v.muestra ? v.boton : T("Descargar PDF"); if (bc) bc.style.display = v.muestra ? "none" : "";
        try { listo[sel] = listo[sel] || await v.blob(); if (sel === +b.dataset.ver) await pinta(a, listo[sel]); } catch (x) { falla(); } return;
      }
      if (b.dataset.z === "baja") {
        if (venta) { cierra(false); if (venta.alTocar) setTimeout(venta.alTocar, 60); return; }
        if (V && V[sel].muestra) { var f = V[sel].alTocar; cierra(false); if (f) setTimeout(f, 60); return; }
        b.disabled = true; var ok = true; try { ok = await guarda(listo[sel], nombre); } catch (x) {} b.disabled = false; if (ok !== false) cierra(true);
      } else if (b.dataset.z === "comparte") { try { await navigator.share({ files: [new File([listo[sel]], nombre, { type: "application/pdf" })], title: nombre }); cierra(true); } catch (x) {} }
    });
    return a.promesa;
  }
  function imagen(cv, titulo) { var a = abre(titulo || T("Vista previa"), ""), i = new Image(); i.alt = titulo || ""; i.onload = function () { if (!a.vivo) return; var h = a.el.querySelector(".bvz-h"); h.innerHTML = ""; h.appendChild(i); if (a.base < 500) zoom(0, 1.75), a.el.querySelector(".bvz-c").scrollTo(0, 0); }; i.src = cv.toDataURL ? cv.toDataURL("image/png") : cv; return a.promesa; }
  /** Dibuja el PDF dentro de un contenedor propio, con su lupa, ajuste al ancho y pellizco. Devuelve cuántas páginas tiene. */
  async function enLinea(blob, caja) {
    if (!caja || !caja.isConnected) return 0;
    if (caja._bvzOff) { try { caja._bvzOff(); } catch (e) {} caja._bvzOff = null; }
    var turno = caja._bvzT = (caja._bvzT || 0) + 1;
    var medir = function () {
      var cw = caja.clientWidth;
      if (cw <= 0 && caja.parentElement) cw = Math.max(0, caja.parentElement.clientWidth - 20);
      return cw > 0 ? Math.min(860, cw) : 0;
    };
    var L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
    if (!caja.isConnected || turno !== caja._bvzT) return 0;
    var base = medir();
    if (base <= 0) return 0;
    var z = 1, hoja = d.createElement("div"), P = [], vivo = true, tNit = 0;
    hoja.className = "bvz-en"; hoja.style.cssText = "display:grid;gap:14px;margin:0 auto;width:" + base + "px;max-width:none";
    var dpr = Math.min(2, w.devicePixelRatio || 1);
    var escalaPx = function () { return Math.min(2400, Math.max(320, base * z) * Math.max(1.5, dpr)); };
    var renderPag = async function (p, px) {
      if (!vivo || !caja.isConnected || turno !== caja._bvzT || p.ocupa || (p.w && p.w >= px * .92)) return;
      p.ocupa = true;
      var v0 = p.pg.getViewport({ scale: 1 }), v = p.pg.getViewport({ scale: px / v0.width });
      var k = d.createElement("canvas"); k.width = Math.round(v.width); k.height = Math.round(v.height);
      try {
        await p.pg.render({ canvasContext: k.getContext("2d"), viewport: v }).promise;
        if (vivo && caja.isConnected && turno === caja._bvzT) {
          p.cv.width = k.width; p.cv.height = k.height; p.cv.getContext("2d").drawImage(k, 0, 0); p.w = k.width;
        }
      } catch (e) {}
      p.ocupa = false;
    };
    var nitidoEnLinea = async function () {
      if (!vivo || !caja.isConnected || turno !== caja._bvzT) return;
      var px = escalaPx();
      for (var i = 0; i < P.length; i++) await renderPag(P[i], px);
    };
    for (var i = 1; i <= doc.numPages; i++) {
      var pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), px0 = Math.min(2400, Math.max(420, base) * Math.max(1.75, dpr));
      var v = pg.getViewport({ scale: px0 / v0.width }), cv = d.createElement("canvas");
      cv.width = Math.round(v.width); cv.height = Math.round(v.height);
      cv.style.cssText = "display:block;width:100%;height:auto;background:#fff;box-shadow:0 2px 12px #0f172a26";
      cv.setAttribute("role", "img"); cv.setAttribute("aria-label", T("Página ") + i + T(" de ") + doc.numPages);
      await pg.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise;
      if (!caja.isConnected || turno !== caja._bvzT) return 0;
      P.push({ pg: pg, cv: cv, w: cv.width, ocupa: false });
    }
    var baseFinal = medir();
    if (!caja.isConnected || turno !== caja._bvzT || baseFinal <= 0) return 0;
    base = baseFinal;
    hoja.style.width = base + "px";
    caja.innerHTML = "";
    P.forEach(function (p) { hoja.appendChild(p.cv); });
    caja.appendChild(hoja);

    var scroller = caja.closest(".bvi-hojas") || caja.parentElement || caja;
    var aplicaZoom = function (s, fijo) {
      if (!vivo || !caja.isConnected) return z;
      var antes = z;
      z = fijo != null ? Math.max(.5, Math.min(3.5, Math.round(fijo * 100) / 100))
        : Math.max(.5, Math.min(3.5, Math.round((z + s * (z >= 2 ? .5 : .25)) * 100) / 100));
      var cx = (scroller.scrollLeft + scroller.clientWidth / 2) / antes;
      var cy = (scroller.scrollTop + scroller.clientHeight / 2) / antes;
      hoja.style.width = Math.round(base * z) + "px";
      if (z !== antes) {
        scroller.scrollLeft = Math.max(0, cx * z - scroller.clientWidth / 2);
        scroller.scrollTop = Math.max(0, cy * z - scroller.clientHeight / 2);
      }
      clearTimeout(tNit); tNit = setTimeout(nitidoEnLinea, 220);
      return z;
    };
    var reajusta = function () {
      if (!vivo || !caja.isConnected) return;
      var nb = medir();
      if (nb > 0 && Math.abs(nb - base) >= 2) {
        base = nb;
        hoja.style.width = Math.round(base * z) + "px";
        clearTimeout(tNit); tNit = setTimeout(nitidoEnLinea, 220);
      }
    };
    var d0 = 0, z0 = 1, dist = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
    var onDbl = function () { aplicaZoom(0, z > 1.2 ? 1 : 2); };
    var onTs = function (e) { if (e.touches.length === 2) { d0 = dist(e.touches); z0 = z; } };
    var onTm = function (e) { if (e.touches.length === 2 && d0) { e.preventDefault(); aplicaZoom(0, z0 * dist(e.touches) / d0); } };
    var onTe = function () { d0 = 0; };
    var onRes = function () { if (!caja.isConnected) return off(); reajusta(); };
    hoja.addEventListener("dblclick", onDbl);
    hoja.addEventListener("touchstart", onTs, { passive: true });
    hoja.addEventListener("touchmove", onTm, { passive: false });
    hoja.addEventListener("touchend", onTe, { passive: true });
    w.addEventListener("resize", onRes);
    var ro = null;
    if (typeof w.ResizeObserver === "function") {
      try { ro = new w.ResizeObserver(function () { if (!caja.isConnected) return off(); reajusta(); }); ro.observe(caja); } catch (e) { ro = null; }
    }
    function off() {
      vivo = false; clearTimeout(tNit);
      w.removeEventListener("resize", onRes);
      if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
    }
    caja._bvzOff = off;
    caja.zoom = aplicaZoom;
    caja.reajusta = reajusta;
    return doc.numPages;
  }
  w.BivecVisor = { enLinea: enLinea, pdf: pdf, imagen: imagen, abierto: function () { return !!act || !!ign; } };
})(window, document);

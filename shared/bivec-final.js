/* BIVEC: el cierre de todas las herramientas. Una sola acción principal según el momento de la persona:
   1) mira un ejemplo  -> lo que sigue es subir sus datos;
   2) ya tiene su resultado -> lo que sigue es guardarlo.
   Lo demás queda en una lista plegada donde cada opción dice para qué sirve. Lo de pago va aparte y con precio.
   Studio pide el bloque ya armado con BivecFinal.html(); en las calculadoras se reordena la fila de botones que ya existe. */
(function (G) {
  "use strict";
  var D = document, l = (D.documentElement.lang || "es").slice(0, 2);
  var T = {
    es: { ver: "Ver texto completo", menos: "Ver menos", t: "Guarda tu resultado", mas: "Otras formas de guardarlo", ejT: "Esto es un ejemplo", ejP: "Sube tu archivo y verás este mismo resultado con tus datos. El archivo no sale de tu equipo.", ejB: "Subir mis datos", ejO: "o pégalos desde Excel", ejM: "Descargar este ejemplo", gratis: "Gratis.",
      kT: "Paquete para tesis o revista (600 DPI + Word + R/Python)", kP: "TIFF 600 DPI sin pérdida, SVG vectorial editable, tabla en Word (.docx), scripts completos R/Python y sello SHA-256. $29 USD, pago único.", kB: "Desbloquear paquete ($29)", kD: "Descargar mi paquete (.zip)", kF: "Paquete para revista ($29)", kFd: "TIFF 600 DPI, SVG vectorial, Word (.docx) y scripts R/Python. Pago único.",
      limpio: "Tus respuestas en números, listas para Excel, SPSS o Jamovi.", csv: "Para abrirlo en SPSS, Jamovi o R.", studio: "Para hacer tablas y gráficos con esta base.", word: "Documento que puedes editar.", wordPro: "Word (.docx) incluido en el Paquete Editorial ($29) o BIVEC Pro.", tabla: "Para pegarla en un Word o Google Docs que ya tienes.", texto: "El texto listo para pegarlo en tu documento.", cita: "Para poner esta herramienta en tu bibliografía.", hoja: "Para abrirlo en Excel.", pdf: "Para imprimir o enviar.", png: "Vista previa en imagen (150 DPI) para diapositivas o borradores.", svg: "Vector editable incluido en el Paquete Editorial ($29) o Pro.", sav: "Tus datos para abrirlos en SPSS.", proforma: "Cotización PDF para que pague tu universidad o institución.", modelo: "El modelo entrenado en JSON, para guardarlo o compartirlo." },
    en: { ver: "Show full text", menos: "Show less", t: "Save your result", mas: "Other ways to save it", ejT: "This is an example", ejP: "Upload your file to see this same result with your data. The file never leaves your device.", ejB: "Upload my data", ejO: "or paste it from Excel", ejM: "Download this example", gratis: "Free.",
      kT: "Journal & Thesis Publication Kit (600 DPI + Word + R/Python)", kP: "Lossless 600 DPI TIFF, editable vector SVG, Word (.docx) table, full R & Python scripts, and SHA-256 certificate. $29 USD, one-time payment.", kB: "Unlock Kit ($29)", kD: "Download my Kit (.zip)", kF: "Journal Kit ($29)", kFd: "600 DPI TIFF, vector SVG, Word (.docx) and R/Python scripts. One payment.",
      limpio: "Your answers as numbers, ready for Excel, SPSS or Jamovi.", csv: "To open it in SPSS, Jamovi or R.", studio: "To make tables and charts with this data.", word: "A document you can edit.", wordPro: "Word (.docx) included in the Publication Kit ($29) or BIVEC Pro.", tabla: "To paste into a Word or Google Docs file you already have.", texto: "Text ready to paste into your document.", cita: "To list this tool in your references.", hoja: "To open it in Excel.", pdf: "To print or send.", png: "Free preview image (150 DPI) for slides or drafts.", svg: "Editable vector included in the Publication Kit ($29) or Pro.", sav: "Your data, ready to open in SPSS.", proforma: "PDF quote so your university or grant can pay.", modelo: "The trained model in JSON, to keep or share." },
    pt: { ver: "Ver texto completo", menos: "Ver menos", t: "Salve seu resultado", mas: "Outras formas de salvar", ejT: "Isto é um exemplo", ejP: "Envie seu arquivo e veja este mesmo resultado com seus dados. O arquivo não sai do seu dispositivo.", ejB: "Enviar meus dados", ejO: "ou cole do Excel", ejM: "Baixar este exemplo", gratis: "Grátis.",
      kT: "Pacote para tese ou revista (600 DPI + Word + R/Python)", kP: "TIFF 600 DPI sem perdas, SVG vetorial editável, tabela em Word (.docx), scripts completos R/Python e selo SHA-256. $29 USD, pagamento único.", kB: "Desbloquear pacote ($29)", kD: "Baixar meu pacote (.zip)", kF: "Pacote para revista ($29)", kFd: "TIFF 600 DPI, SVG vetorial, Word (.docx) e scripts R/Python. Pagamento único.",
      limpio: "Suas respostas em números, prontas para Excel, SPSS ou Jamovi.", csv: "Para abrir no SPSS, Jamovi ou R.", studio: "Para fazer tabelas e gráficos com esta base.", word: "Documento que você pode editar.", wordPro: "Word (.docx) incluído no Pacote Editorial ($29) ou BIVEC Pro.", tabla: "Para colar em um Word ou Google Docs que você já tem.", texto: "O texto pronto para colar no seu documento.", cita: "Para incluir esta ferramenta nas suas referências.", hoja: "Para abrir no Excel.", pdf: "Para imprimir ou enviar.", png: "Prévia gratuita em imagem (150 DPI) para slides ou rascunhos.", svg: "Vetor editável incluído no Pacote Editorial ($29) ou Pro.", sav: "Seus dados para abrir no SPSS.", proforma: "Orçamento PDF para sua universidade ou instituição pagar.", modelo: "O modelo treinado em JSON, para guardar ou compartilhar." },
    fr: { ver: "Voir tout le texte", menos: "Voir moins", t: "Enregistrez votre résultat", mas: "Autres façons de l'enregistrer", ejT: "Ceci est un exemple", ejP: "Importez votre fichier pour voir ce même résultat avec vos données. Le fichier ne quitte pas votre appareil.", ejB: "Importer mes données", ejO: "ou collez-les depuis Excel", ejM: "Télécharger cet exemple", gratis: "Gratuit.",
      kT: "Pack Publication revue ou thèse (600 DPI + Word + R/Python)", kP: "TIFF 600 DPI sans perte, SVG vectoriel modifiable, tableau Word (.docx), scripts complets R/Python et certificat SHA-256. 29\u00a0$ USD, paiement unique.", kB: "Débloquer le pack (29\u00a0$)", kD: "Télécharger mon pack (.zip)", kF: "Pack revue (29\u00a0$)", kFd: "TIFF 600 DPI, SVG vectoriel, Word (.docx) et scripts R/Python. Paiement unique.",
      limpio: "Vos réponses en nombres, prêtes pour Excel, SPSS ou Jamovi.", csv: "Pour l'ouvrir dans SPSS, Jamovi ou R.", studio: "Pour faire des tableaux et des graphiques avec cette base.", word: "Un document que vous pouvez modifier.", wordPro: "Word (.docx) inclus dans le Pack Publication (29\u00a0$) ou BIVEC Pro.", tabla: "Pour le coller dans un Word ou Google Docs existant.", texto: "Le texte prêt à coller dans votre document.", cita: "Pour citer cet outil dans vos références.", hoja: "Pour l'ouvrir dans Excel.", pdf: "Pour imprimer ou envoyer.", png: "Aperçu gratuit en image (150 DPI) pour diapositives ou brouillons.", svg: "Vecteur modifiable inclus dans le Pack Publication (29\u00a0$) ou Pro.", sav: "Vos données, à ouvrir dans SPSS.", proforma: "Devis PDF pour que votre université ou laboratoire paie.", modelo: "Le modèle entraîné en JSON, à conserver ou partager." }
  }, t = T[l] || T.en, abierto = false, n = 0;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clase(x) {
    if (/cita|citation|cite|citação/i.test(x)) return "cita";
    if (/\.csv|excel|xlsx/i.test(x)) return "hoja"; if (/pdf/i.test(x)) return "pdf"; if (/word|docx/i.test(x)) return "word";
    if (/^\S+\s+(la |le |a |the )?(tabl|tabel)/i.test(x)) return "tabla"; return "texto";
  }
  function fila(b, d) { var id = "bvfD" + (++n); return '<div class="bvf-op"><button type="button" class="bvf-b' + (b.c ? " " + b.c : "") + '" ' + b.a + ' aria-describedby="' + id + '">' + esc(b.x) + '</button><small id="' + id + '">' + esc(d) + "</small></div>"; }
  function plegado(titulo, corto, dentro) { return '<details class="bvf-mas"' + (abierto ? " open" : "") + "><summary><span><b>" + esc(titulo) + "</b><small>" + esc(corto) + '</small></span></summary><div class="bvf-lista">' + dentro + "</div></details>"; }
  function corto(L) { return L.map(function (b) { return b.s || b.x; }).join(", ").replace(/\s*\((\.\w+|gratis|free|grátis|gratuit)\)/gi, ""); }
  function kitBloque(kit) {
    if (!kit) return "";
    return '<div class="bvf-kit" style="border:1.5px solid #0F766E;"><div><b>' + esc(t.kT) + "</b><small>" + esc(t.kP) + '</small></div><button type="button" class="st-btn st-btn-pro" style="background:#0F766E!important;color:#FFFFFF!important;border-color:#0F766E!important;" data-bvf-kit ' + kit.a + ">" + esc(pago ? t.kD : t.kB) + "</button></div>";
  }

  /* Studio. o = { ej, pri:{a,x,k}, ops:[{a,x,k,s}], kit:{a}, nota } */
  function html(o) {
    var ops = o.ops.filter(Boolean), kit = o.kit, h;
    if (o.ej) {
      ops = [o.pri].concat(ops);
      h = '<p class="bvf-t">' + esc(t.ejT) + '</p><p class="bvf-p">' + esc(t.ejP) + '</p><div class="bvf-pri"><button type="button" class="st-btn st-btn-primary" data-bvf-sube data-bvc-ico="upload">' + esc(t.ejB) + "</button></div>";
      return '<section class="bvf bvf-ej" aria-label="' + esc(t.ejT) + '">' + h + kitBloque(kit) + plegado(t.ejM, corto(ops), ops.map(function (b) { return fila(b, t[b.k]); }).join("")) + "</section>";
    }
    h = '<p class="bvf-t">' + esc(t.t) + '</p><div class="bvf-pri"><button type="button" class="st-btn st-btn-primary" ' + o.pri.a + ">" + esc(o.pri.x) + '</button></div><p class="bvf-p">' + esc(t.gratis + " " + t[o.pri.k]) + (o.nota ? " " + esc(o.nota) + "." : "") + "</p>";
    return '<section class="bvf" aria-label="' + esc(t.t) + '">' + h + kitBloque(kit) + (ops.length ? plegado(t.mas, corto(ops), ops.map(function (b) { return fila(b, t[b.k]); }).join("")) : "") + "</section>";
  }

  /* Quien ya pagó ve «Descargar mi paquete (.zip)» */
  var pago = false, visto = false;
  function isPaidLocal() {
    if (pago) return true;
    try {
      var d = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}");
      if (d && (d.plan === "pro" || d.pro === true)) return true;
    } catch (e) {}
    return false;
  }
  function mirapago() {
    if (visto || !D.querySelector("[data-bvf-kit]")) return; visto = true;
    try { if (!localStorage.getItem("bivec:session") || !G.BivecPaywall) return; } catch (e) { return; }
    G.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass").then(function (a) { if (a === true || (a && a.unlocked)) { pago = true; D.querySelectorAll("[data-bvf-kit]").forEach(function (b) { b.textContent = t.kD; }); } }, function () {});
  }
  if (G.addEventListener) G.addEventListener("bivec:entitlement-unlocked", function () { pago = true; D.querySelectorAll("[data-bvf-kit]").forEach(function (b) { b.textContent = t.kD; }); });

  /* En el celular el párrafo del resultado se ve en pocas líneas y se abre con un toque. Al copiar va completo. */
  function pliega() {
    if (!G.matchMedia || !matchMedia("(max-width:680px)").matches) return;
    [].forEach.call(D.querySelectorAll("main .apa-box,main .ca-prose-box"), function (c) {
      var b = c.__bvfB; if (!c.offsetWidth) return;
      if (!b) { b = c.__bvfB = D.createElement("button"); b.type = "button"; b.className = "bvf-mast"; b.setAttribute("aria-expanded", "false"); b.textContent = t.ver; c.parentNode.insertBefore(b, c.nextSibling); c.classList.add("bvf-corto"); b.onclick = function () { var a = c.classList.toggle("bvf-corto"); b.textContent = a ? t.ver : t.menos; b.setAttribute("aria-expanded", String(!a)); }; }
      if (c.classList.contains("bvf-corto")) { var x = c.scrollHeight > c.clientHeight + 24; b.hidden = !x; c.classList.toggle("bvf-vela", x); }
    });
  }

  /* Calculadoras: la misma fila de botones, ordenada. Los botones son los mismos, así que siguen haciendo lo mismo. */
  var F = null;
  function monta() {
    var c = D.getElementById("bvcCiteSelfBtn"), r = c && c.closest(".btn-row"); if (!r || F) return;
    var B = [].slice.call(r.children).filter(function (x) { return /^(BUTTON|A)$/.test(x.tagName); }), resto = [].slice.call(r.children).filter(function (x) { return B.indexOf(x) < 0; });
    var pri = B.filter(function (b) { return /word|docx/i.test(b.textContent); })[0] || B[0], cls = pri.className;
    r.classList.remove("btn-row"); r.classList.add("bvf"); r.setAttribute("role", "group");
    var tit = D.createElement("p"), p = D.createElement("p"), z = D.createElement("div"), d = D.createElement("div"), s = D.createElement("div"), sube = D.createElement("button"), pega = D.createElement("button"), op = D.createElement("div");
    tit.className = "bvf-t"; p.className = "bvf-p"; z.className = "bvf-pri"; op.className = "bvf-op";
    sube.type = pega.type = "button"; sube.className = "btn"; sube.setAttribute("data-bvf-sube", ""); sube.setAttribute("data-bvc-ico", "upload"); sube.textContent = t.ejB;
    pega.className = "bvf-pega"; pega.setAttribute("data-bvf-pega", ""); pega.textContent = t.ejO;
    d.innerHTML = plegado(t.mas, "", ""); d = d.firstChild; var li = d.querySelector(".bvf-lista");
    li.appendChild(op);
    B.forEach(function (b) {
      if (b === pri) return; var o = D.createElement("div"), e = D.createElement("small"); o.className = "bvf-op"; e.id = "bvfD" + (++n);
      b.className = "bvf-b"; b.setAttribute("aria-describedby", e.id); e.textContent = t[b === c ? "cita" : clase(b.textContent.trim())]; o.appendChild(b); o.appendChild(e); li.appendChild(o);
    });
    var pe = D.createElement("small"); pe.textContent = t.word;
    [tit, p, z, s, d].forEach(function (x) { r.appendChild(x); }); s.className = "bvf-aviso"; resto.forEach(function (x) { s.appendChild(x); });
    F = { ej: null, pinta: function (ej) {
      if (F.ej === ej) return; F.ej = ej; r.classList.toggle("bvf-ej", ej); r.setAttribute("aria-label", ej ? t.ejT : t.t);
      tit.textContent = ej ? t.ejT : t.t; p.textContent = ej ? t.ejP : t.gratis + " " + t.word; z.textContent = "";
      var N = B.filter(function (b) { return ej || b !== pri; }).map(function (b) { return { x: b.textContent.trim() }; });
      d.querySelector("summary b").textContent = ej ? t.ejM : t.mas; d.querySelector("summary small").textContent = corto(N);
      if (ej) { z.appendChild(sube); z.appendChild(pega); pri.className = "bvf-b"; op.appendChild(pri); op.appendChild(pe); r.insertBefore(p, z); } else { pri.className = cls; z.appendChild(pri); r.insertBefore(p, s); }
      op.hidden = !ej;
    } };
    estado();
  }
  function estado() { pliega(); if (F) F.pinta(!!(G.BivecSubir && G.BivecSubir.ejemplo())); }

  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-bvf-sube],[data-bvf-pega]");
    if (b) { var i = D.querySelector("#stFileInput,#mlFileIn,#netFileInput"); if (b.hasAttribute("data-bvf-pega")) G.BivecSubir && G.BivecSubir.pega(); else if (i) i.click(); else if ((i = D.getElementById("caResetBtn"))) { i.click(); if ((i = D.getElementById("caFileIn"))) i.click(); } else if (G.BivecSubir) G.BivecSubir.sube(); }
    setTimeout(estado, 60);
  });
  D.addEventListener("input", function () { setTimeout(estado, 60); });
  D.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("bvf-mas")) abierto = e.target.open; }, true);
  G.BivecFinal = { html: html, estado: estado, isPaid: isPaidLocal, t: t };
  function ya() { setTimeout(function () { monta(); pliega(); }, 0); setTimeout(mirapago, 2500); }
  if (D.readyState === "complete") ya(); else D.addEventListener("DOMContentLoaded", ya);
})(window);

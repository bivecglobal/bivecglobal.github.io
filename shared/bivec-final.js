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
      kT: "¿Lo vas a publicar en una revista?", kP: "Kit con la imagen a 600 DPI, la tabla en Word y el código en R y Python. $29, un solo pago.", kB: "Ver qué trae", kD: "Descargar mi kit", kF: "Kit para revista ($29)", kFd: "Imagen a 600 DPI, tabla en Word y código. Pago único.",
      limpio: "Tus respuestas en números, listas para Excel, SPSS o Jamovi.", csv: "Para abrirlo en SPSS, Jamovi o R.", studio: "Para hacer tablas y gráficos con esta base.", word: "Documento que puedes editar.", tabla: "Para pegarla en un Word o Google Docs que ya tienes.", texto: "El texto listo para pegarlo en tu documento.", cita: "Para poner esta herramienta en tu bibliografía.", hoja: "Para abrirlo en Excel.", pdf: "Para imprimir o enviar.", png: "Imagen para Word o PowerPoint.", svg: "Imagen que puedes editar en Illustrator o Inkscape.", sav: "Tus datos para abrirlos en SPSS.", proforma: "Cotización para que pague tu universidad o institución.", modelo: "El modelo entrenado, para guardarlo o compartirlo." },
    en: { ver: "Show full text", menos: "Show less", t: "Save your result", mas: "Other ways to save it", ejT: "This is an example", ejP: "Upload your file to see this same result with your data. The file never leaves your device.", ejB: "Upload my data", ejO: "or paste it from Excel", ejM: "Download this example", gratis: "Free.",
      kT: "Publishing it in a journal?", kP: "Kit with the 600 DPI image, the Word table and the R and Python code. $29, one payment.", kB: "See what is inside", kD: "Download my kit", kF: "Journal kit ($29)", kFd: "600 DPI image, Word table and code. One payment.",
      limpio: "Your answers as numbers, ready for Excel, SPSS or Jamovi.", csv: "To open it in SPSS, Jamovi or R.", studio: "To make tables and charts with this data.", word: "A document you can edit.", tabla: "To paste into a Word or Google Docs file you already have.", texto: "Text ready to paste into your document.", cita: "To list this tool in your references.", hoja: "To open it in Excel.", pdf: "To print or send.", png: "Image for Word or PowerPoint.", svg: "Image you can edit in Illustrator or Inkscape.", sav: "Your data, ready to open in SPSS.", proforma: "A quote so your university or institution can pay.", modelo: "The trained model, to keep or share." },
    pt: { ver: "Ver texto completo", menos: "Ver menos", t: "Salve seu resultado", mas: "Outras formas de salvar", ejT: "Isto é um exemplo", ejP: "Envie seu arquivo e veja este mesmo resultado com seus dados. O arquivo não sai do seu dispositivo.", ejB: "Enviar meus dados", ejO: "ou cole do Excel", ejM: "Baixar este exemplo", gratis: "Grátis.",
      kT: "Vai publicar em uma revista?", kP: "Kit com a imagem em 600 DPI, a tabela em Word e o código em R e Python. $29, pagamento único.", kB: "Ver o que vem", kD: "Baixar meu kit", kF: "Kit para revista ($29)", kFd: "Imagem em 600 DPI, tabela em Word e código. Pagamento único.",
      limpio: "Suas respostas em números, prontas para Excel, SPSS ou Jamovi.", csv: "Para abrir no SPSS, Jamovi ou R.", studio: "Para fazer tabelas e gráficos com esta base.", word: "Documento que você pode editar.", tabla: "Para colar em um Word ou Google Docs que você já tem.", texto: "O texto pronto para colar no seu documento.", cita: "Para incluir esta ferramenta nas suas referências.", hoja: "Para abrir no Excel.", pdf: "Para imprimir ou enviar.", png: "Imagem para Word ou PowerPoint.", svg: "Imagem que você pode editar no Illustrator ou Inkscape.", sav: "Seus dados para abrir no SPSS.", proforma: "Orçamento para sua universidade ou instituição pagar.", modelo: "O modelo treinado, para guardar ou compartilhar." },
    fr: { ver: "Voir tout le texte", menos: "Voir moins", t: "Enregistrez votre résultat", mas: "Autres façons de l'enregistrer", ejT: "Ceci est un exemple", ejP: "Importez votre fichier pour voir ce même résultat avec vos données. Le fichier ne quitte pas votre appareil.", ejB: "Importer mes données", ejO: "ou collez-les depuis Excel", ejM: "Télécharger cet exemple", gratis: "Gratuit.",
      kT: "Vous allez le publier dans une revue ?", kP: "Kit avec l'image en 600 DPI, le tableau Word et le code R et Python. 29\u00a0$, paiement unique.", kB: "Voir le contenu", kD: "Télécharger mon kit", kF: "Kit pour revue (29\u00a0$)", kFd: "Image en 600 DPI, tableau Word et code. Paiement unique.",
      limpio: "Vos réponses en nombres, prêtes pour Excel, SPSS ou Jamovi.", csv: "Pour l'ouvrir dans SPSS, Jamovi ou R.", studio: "Pour faire des tableaux et des graphiques avec cette base.", word: "Un document que vous pouvez modifier.", tabla: "Pour le coller dans un Word ou Google Docs existant.", texto: "Le texte prêt à coller dans votre document.", cita: "Pour citer cet outil dans vos références.", hoja: "Pour l'ouvrir dans Excel.", pdf: "Pour imprimer ou envoyer.", png: "Image pour Word ou PowerPoint.", svg: "Image modifiable dans Illustrator ou Inkscape.", sav: "Vos données, à ouvrir dans SPSS.", proforma: "Un devis pour que votre université ou institution paie.", modelo: "Le modèle entraîné, à conserver ou partager." }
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

  /* Studio. o = { ej, pri:{a,x,k}, ops:[{a,x,k,s}], kit:{a}, nota } */
  function html(o) {
    var ops = o.ops.filter(Boolean), kit = o.kit, h;
    if (o.ej) {
      ops = [o.pri].concat(ops);
      h = '<p class="bvf-t">' + esc(t.ejT) + '</p><p class="bvf-p">' + esc(t.ejP) + '</p><div class="bvf-pri"><button type="button" class="st-btn st-btn-primary" data-bvf-sube data-bvc-ico="upload">' + esc(t.ejB) + "</button></div>";
      return '<section class="bvf bvf-ej" aria-label="' + esc(t.ejT) + '">' + h + plegado(t.ejM, corto(ops), ops.map(function (b) { return fila(b, t[b.k]); }).join("") + (kit ? fila({ a: kit.a, x: t.kF, c: "st-btn-pro" }, t.kFd) : "")) + "</section>";
    }
    h = '<p class="bvf-t">' + esc(t.t) + '</p><div class="bvf-pri"><button type="button" class="st-btn st-btn-primary" ' + o.pri.a + ">" + esc(o.pri.x) + '</button></div><p class="bvf-p">' + esc(t.gratis + " " + t[o.pri.k]) + (o.nota ? " " + esc(o.nota) + "." : "") + "</p>";
    return '<section class="bvf" aria-label="' + esc(t.t) + '">' + h + (ops.length ? plegado(t.mas, corto(ops), ops.map(function (b) { return fila(b, t[b.k]); }).join("")) : "") +
      (kit ? '<div class="bvf-kit"><div><b>' + esc(t.kT) + "</b><small>" + esc(t.kP) + '</small></div><button type="button" class="st-btn st-btn-pro" data-bvf-kit ' + kit.a + ">" + esc(pago ? t.kD : t.kB) + "</button></div>" : "") + "</section>";
  }

  /* Quien ya pagó ve «Descargar mi kit» */
  var pago = false, visto = false;
  function mirapago() {
    if (visto || !D.querySelector("[data-bvf-kit]")) return; visto = true;
    try { if (!localStorage.getItem("bivec:session") || !G.BivecPaywall) return; } catch (e) { return; }
    G.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass").then(function (a) { if (a === true || (a && a.unlocked)) { pago = true; var b = D.querySelector("[data-bvf-kit]"); if (b) b.textContent = t.kD; } }, function () {});
  }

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
  G.BivecFinal = { html: html, estado: estado, t: t };
  function ya() { setTimeout(function () { monta(); pliega(); }, 0); setTimeout(mirapago, 2500); }
  if (D.readyState === "complete") ya(); else D.addEventListener("DOMContentLoaded", ya);
})(window);

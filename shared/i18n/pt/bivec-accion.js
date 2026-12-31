/* Generado por tools/espejo/espejo.py a partir de /shared/bivec-accion.js: no editar aquí. */
/* BIVEC: el botón que toca ahora, siempre a mano.
   1) Subir Excel, CSV o SPSS en las calculadoras (antes solo se podía pegar) y elegir las columnas.
   2) En el celular, un solo botón fijo sobre la barra, y solo cuando el botón de la página no se ve.
   Los archivos se leen en el navegador: nada se envía. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, P = (document.documentElement.getAttribute("data-es")||location.pathname), mq = matchMedia("(max-width:680px)");
  var L = (H.lang || "es").slice(0, 2), SUBE = { es: "Subir mis datos", en: "Upload my data", pt: "Enviar meus dados", fr: "Importer mes données", de: "Meine Daten hochladen" }[L] || "Subir mis datos";
  var S = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var FLECHA = S + '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>', BAJA = S + '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>';
  var ACEPTA = ".xlsx,.csv,.tsv,.txt,.sav,.zsav";
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function crea(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === "button") e.type = "button"; return e; }
  function lector() {
    if (window.BivecStudioIO) return Promise.resolve(window.BivecStudioIO);
    return new Promise(function (ok, mal) { var s = crea("script"); s.src = "/shared/studio/bivec-studio-io.js?v=20261227v293"; s.onload = function () { ok(window.BivecStudioIO); }; s.onerror = function () { mal(new Error("Não foi possível carregar o leitor de arquivos. Verifique sua conexão.")); }; D.head.appendChild(s); });
  }
  function elige(cb) { var i = crea("input"); i.type = "file"; i.accept = ACEPTA; i.hidden = true; i.onchange = function () { var f = i.files[0]; i.remove(); if (f) cb(f); }; D.body.appendChild(i); i.click(); }

  /* ---------- ventana ---------- */
  function hoja(titulo) {
    var d = crea("dialog", "bva-hoja"), h = crea("div", "bva-cab"), x = crea("button", "bva-x", "Fechar"), c = crea("div", "bva-cuerpo"), p = crea("div", "bva-pie");
    h.appendChild(crea("strong", "", titulo)); h.appendChild(x); d.appendChild(h); d.appendChild(c); d.appendChild(p); D.body.appendChild(d); d.setAttribute("aria-label", titulo);
    x.onclick = function () { d.close(); }; d.addEventListener("close", function () { d.remove(); }); d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.showModal(); return { d: d, c: c, p: p };
  }

  /* ---------- calculadoras: qué columnas necesita cada una ---------- */
  // n: mínimo y máximo de columnas · num: solo números · g: también acepta puntaje + grupo · par: filas completas · todo: toda la hoja
  var C = {
    "alfa-cronbach-omega": { n: [2, 99], num: 1, q: "as perguntas do seu questionário" }, "calculadora-kr20": { n: [2, 99], q: "as perguntas da prova" }, "kmo-bartlett-online": { n: [3, 99], num: 1, q: "as perguntas do seu questionário" },
    "tabla-descriptivos-correlaciones-apa7": { n: [2, 12], num: 1, q: "as pontuações que você quer descrever" }, "prueba-normalidad-shapiro-wilk": { n: [1, 12], num: 1, q: "as pontuações que você quer verificar" }, "generador-baremos-percentiles": { n: [1, 1], num: 1, q: "a coluna de pontuação total" },
    "correlacion-spearman-apa7": { n: [2, 2], num: 1, par: 1, q: "as 2 variáveis que você quer relacionar" }, "regresion-lineal-simple-apa7": { n: [2, 2], num: 1, par: 1, q: "primeiro a que prevê (X) e depois o resultado (Y)" }, "prueba-wilcoxon-apa7": { n: [2, 2], num: 1, par: 1, q: "primeiro o antes e depois o depois" },
    "t-de-student-apa7": { n: [2, 2], num: 1, g: 2, q: "os 2 grupos", rel: "#tabPair" }, "u-de-mann-whitney-apa7": { n: [2, 2], num: 1, g: 2, q: "os 2 grupos" }, "tamano-efecto-d-cohen": { n: [2, 2], num: 1, g: 2, q: "os 2 grupos", modo: "#mRaw" },
    "anova-un-factor-apa7": { n: [3, 12], num: 1, g: 12, q: "os grupos (3 ou mais)" }, "kruskal-wallis-apa7": { n: [3, 12], num: 1, g: 12, q: "os grupos (3 ou mais)" },
    "chi-cuadrado-apa7": { n: [2, 2], par: 1, q: "as 2 categorias que você quer cruzar" }, "kappa-cohen-fleiss": { n: [2, 30], q: "uma coluna para cada avaliador" }, "contraste-hipotesis-apa7": { n: [2, 12], q: "as colunas que você quer comparar" },
    "v-de-aiken": { n: [2, 60], todo: 1, q: "a coluna da pergunta e as de cada juiz" }, "indice-de-lawshe-cvr": { n: [2, 60], todo: 1, q: "a coluna do item e as de cada juiz" }, "ave-fiabilidad-compuesta": { n: [1, 1], num: 1, q: "a coluna com as cargas fatoriais" }
  }, slug = (P.match(/^\/herramientas\/([^/]+)\//) || [])[1], cfg = slug && C[slug], caja = cfg && $("#inData,#hypInput,#bScores,#normInput,#inMatrix"), ejemplo = false, bSube = null, usado = false;

  function vacio(v) { return v == null || /^\s*$/.test(String(v)); }
  function limpia(v) { return String(v == null ? "" : v).replace(/[\t\r\n]+/g, " ").trim(); }
  function escribe(ds, cols, nota) {
    if (cfg.modo && $(cfg.modo) && !$(cfg.modo).classList.contains("active")) $(cfg.modo).click();
    var pega = $('.wb-si-tab[data-mode="paste"]'); if (pega) pega.click();
    var filas = ds.map(function (r) { return r.map(limpia).join("\t"); }); caja.value = cols.map(limpia).join("\t") + "\n" + filas.join("\n");
    ejemplo = false; caja.dispatchEvent(new Event("input", { bubbles: true })); caja.scrollTop = 0;
    var n = $(".bva-nota"); if (!n) { n = crea("p", "bva-nota"); n.setAttribute("role", "status"); caja.parentNode.insertBefore(n, caja); } n.textContent = nota;
    n.scrollIntoView({ block: "center", behavior: "auto" }); setTimeout(mira, 300);
  }
  function columnas(file, hojaN) {
    return lector().then(function (io) { return io.parseAnyFile(file, { sheetIndex: hojaN || 0 }); }).then(function (ds) {
      if (!ds.columns || !ds.rows || !ds.rows.length) throw new Error("O arquivo não tem linhas com dados."); pinta(ds, file);
    }).catch(function (e) {
      var v = hoja("Não foi possível abrir o arquivo"); v.c.appendChild(crea("p", "", /\.xls$/i.test(file.name) ? "É um Excel antigo (.xls). Abra, salve como .xlsx e envie de novo." : (/^(The file|O arquivo|Não foi|Le fichier|Impossible)/.test(e.message) ? e.message : "Confira se é um Excel (.xlsx), CSV ou SPSS (.sav) e se a primeira linha tem os títulos.")));
    });
  }
  function pinta(ds, file) {
    var sc = ds.schema || {}, tipo = function (c) { return (sc[c] || {}).type; }, util = ds.columns.filter(function (c) { return sc[c] && sc[c].nValid > 0 && (cfg.todo || !/^(id|meta|text)$/.test(tipo(c))); });
    var numeros = util.filter(function (c) { return /^(numeric|binary)$/.test(tipo(c)) || (tipo(c) === "categorical" && ds.rows.every(function (r) { return vacio(r[c]) || isFinite(Number(String(r[c]).replace(",", "."))); })); });
    var L1 = cfg.num ? numeros : util, v = hoja(file.name.slice(0, 40)), hojas = (ds.meta || {}).sheetNames || [];
    if (hojas.length > 1) { var l = crea("label", "bva-campo", "Planilha do Excel"), s = crea("select"); hojas.forEach(function (h, i) { var o = crea("option", "", h); o.value = i; o.selected = i === ds.meta.activeSheet; s.appendChild(o); }); s.onchange = function () { v.d.close(); columnas(file, +s.value); }; l.appendChild(s); v.c.appendChild(l); }
    if (L1.length < Math.min(cfg.n[0], cfg.g ? 1 : 99)) {
      v.c.appendChild(crea("p", "", cfg.num && util.length ? "As respostas deste arquivo estão em texto, como “Concordo”. Primeiro é preciso transformá-las em números." : "Este arquivo não tem colunas suficientes para este cálculo."));
      if (cfg.num && util.length) { var a = crea("a", "bva-ir", "Transformar em números"); a.href = "/pt/limpeza-dados-questionario/"; v.p.appendChild(a); } return;
    }
    var rel = cfg.rel && $(cfg.rel) && $(cfg.rel).classList.contains("active"), grupos = cfg.g && !rel ? util.filter(function (c) { var u = (sc[c] || {}).nUnique; return u >= (cfg.n[0] > 2 ? 3 : 2) && u <= cfg.g; }) : [];
    var largo = grupos.length > 0 && L1.some(function (c) { return c !== grupos[0]; }), sel = [], ok = crea("button", "bva-ir", ""), lista = crea("div"), pg, gg;
    function campo(t, ops, val) { var l = crea("label", "bva-campo", t), s = crea("select"); ops.forEach(function (c) { var o = crea("option", "", c); o.value = c; o.selected = c === val; s.appendChild(o); }); l.appendChild(s); lista.appendChild(l); return s; }
    function dibuja() {
      lista.textContent = "";
      if (largo) {
        var g0 = grupos.filter(function (c) { return tipo(c) !== "numeric"; })[0] || grupos[0];
        pg = campo("Qual pontuação você quer comparar?", L1, L1.filter(function (c) { return c !== g0 && tipo(c) === "numeric"; })[0] || L1.filter(function (c) { return c !== g0; })[0]); gg = campo("Qual coluna indica o grupo?", grupos, g0);
        ok.textContent = "Usar estas colunas"; ok.disabled = false;
      } else {
        lista.appendChild(crea("p", "", (cfg.n[1] === 1 ? "Toque em " : "Marque ") + cfg.q + ".")); var u = crea("div", "bva-cols"); u.setAttribute("role", "group");
        L1.forEach(function (c) { var b = crea("button", "", c); b.setAttribute("aria-label", c); b.setAttribute("aria-pressed", String(sel.indexOf(c) >= 0)); b.onclick = function () {
          var i = sel.indexOf(c); if (i >= 0) sel.splice(i, 1); else { if (sel.length >= cfg.n[1]) sel.shift(); sel.push(c); }
          $$("button", u).forEach(function (x, k) { var j = sel.indexOf(L1[k]); x.setAttribute("aria-pressed", String(j >= 0)); if (cfg.n[1] === 2 && j >= 0) x.dataset.n = j + 1; else delete x.dataset.n; }); pie();
        }; u.appendChild(b); }); lista.appendChild(u); pie();
      }
      if (cfg.g && !rel && grupos.length) { var t = crea("button", "bva-otro", largo ? "Cada grupo está em sua própria coluna" : "Tenho uma coluna de pontuação e outra de grupo"); t.onclick = function () { largo = !largo; dibuja(); }; lista.appendChild(t); }
    }
    function pie() { var f = cfg.n[0] - sel.length; ok.disabled = f > 0; ok.textContent = f > 0 ? (f === 1 ? "Falta 1 coluna" : "Faltam " + f + " colunas") : "Usar " + sel.length + (sel.length === 1 ? " coluna" : " colunas"); }
    // si hay justo lo que pide, ya viene marcado
    if (cfg.todo || L1.length === cfg.n[0]) sel = L1.slice(0, cfg.n[1]);
    else if (cfg.n[1] === 99) { sel = L1.filter(function (c) { return sc[c].nUnique <= (slug === "calculadora-kr20" ? 2 : 11) && !/total|puntaje|score|suma|edad|age|sexo|g[eé]nero/i.test(c); }); if (slug === "calculadora-kr20" && !sel.some(function (c) { return tipo(c) === "binary"; })) sel = []; else if (slug === "calculadora-kr20") sel = sel.filter(function (c) { return tipo(c) === "binary"; }); }
    else if (slug === "generador-baremos-percentiles") sel = L1.filter(function (c) { return /total|puntaje|score|suma/i.test(c); }).slice(0, 1);
    v.c.appendChild(lista); v.p.appendChild(ok); dibuja();
    if (!largo) $$(".bva-cols button", lista).forEach(function (x, k) { var j = sel.indexOf(L1[k]); if (cfg.n[1] === 2 && j >= 0) x.dataset.n = j + 1; });
    ok.onclick = function () {
      var filas, cols, fuera = 0;
      if (largo) {
        var G = {}, orden = []; if (pg.value === gg.value) { ok.textContent = "Escolha duas colunas diferentes"; return; }
        ds.rows.forEach(function (r) { var g = limpia(r[gg.value]), x = r[pg.value]; if (!g || vacio(x)) { fuera++; return; } if (!G[g]) { G[g] = []; orden.push(g); } G[g].push(x); });
        cols = orden.map(function (g) { return /^[\d.,]+$/.test(g) ? "Grupo " + g : g; }); var mx = Math.max.apply(null, orden.map(function (g) { return G[g].length; })); filas = []; for (var i = 0; i < mx; i++) filas.push(orden.map(function (g) { return i < G[g].length ? G[g][i] : ""; }));
      } else {
        cols = cfg.n[1] === 2 ? sel.slice() : L1.filter(function (c) { return sel.indexOf(c) >= 0; }); filas = ds.rows.map(function (r) { return cols.map(function (c) { return r[c]; }); });
        filas = filas.filter(function (f) { var ok2 = cfg.par || rel || cfg.n[1] === 1 ? !f.some(vacio) : !f.every(vacio); if (!ok2) fuera++; return ok2; });
      }
      v.d.close(); var n = largo ? ds.rows.length - fuera : filas.length;
      escribe(filas, cols, "Seu arquivo está pronto: " + n + " linhas de " + file.name + "." + (fuera ? " Ficaram de fora " + fuera + " com células vazias." : "") + " Ele não saiu do seu dispositivo.");
    };
  }
  // d de Cohen: la caja está en otra pestaña, así que el botón se repite fuera mientras no se vea
  function suelto() {
    if (!cfg.modo || !$(cfg.modo)) return; var b = crea("button", "btn bva-sube bva-suelto"); b.innerHTML = FLECHA + "Enviar Excel ou CSV"; b.onclick = function () { elige(columnas); };
    var f = $(cfg.modo).parentNode; f.parentNode.insertBefore(b, f.nextSibling); var v = function () { b.style.display = caja.offsetParent ? "none" : ""; }; v(); D.addEventListener("click", function () { setTimeout(v, 30); });
  }
  function calculadora() {
    if (!caja) return;
    caja.addEventListener("input", function (e) { if (e.isTrusted) ejemplo = false; }); D.addEventListener("input", function (e) { if (e.isTrusted && e.target.closest && e.target.closest("[class*=wb-si]")) ejemplo = false; });
    D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("main button"); if (b && !b.closest(".bva-hoja") && /ejemplo|exemplo|exemple|example|^\s*(probar|try|testar|essayer)\s|google forms/i.test(b.textContent) && !/^\s*cop/i.test(b.textContent)) ejemplo = true; else if (b && /^\s*(pegar|paste|colar|coller)/i.test(b.textContent)) ejemplo = false; }, true);
    // bivec-smart-input.js ya pone la pestaña «Subir Excel / CSV»: se usa esa, sin repetir el botón
    var tab = $('.wb-si-tab[data-mode="upload"]');
    if (tab) {
      bSube = tab; tab.classList.add("bva-tab"); tab.addEventListener("click", function (e) { e.stopImmediatePropagation(); e.preventDefault(); elige(columnas); }, true);
      $$("main label").forEach(function (l) { if ($("input[type=file]", l) && !l.closest(".wb-si-drop")) l.style.display = "none"; }); suelto(); return;
    }
    var ej = $$("main button").filter(function (b) { return /ejemplo|^probar/i.test(b.textContent) && caja.compareDocumentPosition(b) & 4; })[0], fila = ej && ej.parentNode; if (!fila) return;
    $$("label", fila).forEach(function (l) { if ($("input[type=file]", l)) l.style.display = "none"; });
    bSube = crea("button", "btn bva-sube"); bSube.innerHTML = FLECHA + "Enviar Excel ou CSV"; bSube.onclick = function () { elige(columnas); }; fila.insertBefore(bSube, fila.firstChild);
    $$(":scope > .btn", fila).forEach(function (b) { if (b !== bSube) b.classList.add("btn-soft"); });
    suelto();
  }

  /* ---------- Studio: subir primero y elegir después ---------- */
  function guarda(f) { return new Promise(function (ok, mal) { var q = indexedDB.open("bivec-paso", 1); q.onupgradeneeded = function () { q.result.createObjectStore("a"); }; q.onerror = mal; q.onsuccess = function () { var t = q.result.transaction("a", "readwrite"), s = t.objectStore("a"), r; if (f) s.put({ f: f, t: Date.now() }, "x"); else { r = s.get("x"); s.delete("x"); } t.oncomplete = function () { ok(r && r.result); q.result.close(); }; t.onerror = mal; }; }); }
  function portal() {
    if (!/^(\/(en|pt|fr))?\/studio\/$/.test(P)) return; var h = $$("main h2")[0], c = $$("main .st-hub-card"); if (!h || !c.length) return;
    bSube = crea("button", "btn bva-sube bva-suelto"); bSube.innerHTML = FLECHA + SUBE;
    bSube.onclick = function () { elige(function (f) { var v = hoja("O que você quer fazer com seus dados?"); v.c.appendChild(crea("p", "", f.name)); c.forEach(function (a) { var b = crea("button", "bva-op"), t = $(".st-hub-body h2,.st-hub-body h3,.st-hub-body strong", a) || $(".st-hub-body", a) || a; b.textContent = t.textContent.replace(/\s+/g, " ").trim(); b.onclick = function () { b.disabled = true; guarda(f).then(function () { location.href = a.getAttribute("href") + "?archivo=1"; }, function () { location.href = a.getAttribute("href"); }); }; v.c.appendChild(b); }); }); };
    h.parentNode.insertBefore(bSube, h);
  }
  var FI = "#stFileInput,#mlFileIn,#netFileInput";
  function recibe() {
    if (!/[?&]archivo=1/.test(location.search)) return; history.replaceState(null, "", P);
    guarda().then(function (x) { if (!x || Date.now() - x.t > 6e5) return; var n = 0, z = setInterval(function () { var i = $(FI); if (i && window.BivecStudioIO) { clearInterval(z); var d = new DataTransfer(); d.items.add(x.f); i.files = d.files; usado = true; i.dispatchEvent(new Event("change", { bubbles: true })); } else if (++n > 60) clearInterval(z); }, 150); }).catch(function () {});
  }

  /* ---------- un solo botón fijo en el celular ---------- */
  var fijo = null, hace = null;
  function ve(e) { if (!e || !e.offsetWidth || (e.checkVisibility && !e.checkVisibility())) return false; var r = e.getBoundingClientRect(); return r.bottom > 8 && r.top < innerHeight - 76; }
  function hay(e) { return e && e.offsetWidth > 0 && !e.disabled; }
  function estado() {
    var a = $(".mob-sticky a"), i, r, l, n, t;
    if (a) { t = new URL(a.href).pathname; if (scrollY < 200 || $$("main a[href]").some(function (x) { return x.pathname === t && ve(x); })) return null; return [/aplicar/i.test(a.textContent) ? "Fazer o teste" : "Fazer o teste grátis", "", function () { location.href = a.href; }]; }
    if ((l = $("#rsesList"))) {
      r = $("#rsesRes"); var it = $$(".rses-item", l), falta = it.filter(function (x) { return !$("[aria-checked=true]", x); }), ver = $("[onclick*='checkRsesResult']"), w = $("[onclick*='dlRsesDocx']");
      if (hay(w)) return ve(w) ? null : ["Baixar Word", BAJA, function () { w.click(); }];
      if (!falta.length) return ve(ver) ? null : ["Ver meu resultado", "", function () { ver.click(); }];
      if (falta.some(ve)) return null; n = it.length - falta.length; return [n ? "Continuar: " + n + " de " + it.length : "Fazer o teste grátis", "", function () { falta[0].scrollIntoView({ block: "center", behavior: "smooth" }); }];
    }
    if ($$(".bvf-t,.bvf-pri button").some(ve)) return null;
    if ((i = $(FI))) { l = i.closest("label") || i.parentNode; if (usado || ve(l)) return null; return [SUBE, FLECHA, function () { i.click(); }]; }
    if (P === "/pt/studio/" && bSube) return scrollY < 200 || ve(bSube) ? null : [SUBE, FLECHA, function () { bSube.click(); }];
    if (!slug) return null;
    var dw = $$("main button[onclick*='ocx(']").filter(hay)[0];
    if (caja) { if (caja.value.trim() && !ejemplo && dw) { var hr = $$("main h2").filter(function (x) { return caja.compareDocumentPosition(x) & 4 && x.offsetWidth; })[0]; if (hr && hr.getBoundingClientRect().top > innerHeight * .55) return ["Ver o resultado", "", function () { hr.scrollIntoView({ block: "start", behavior: "smooth" }); }]; return ve(dw) ? null : ["Baixar Word", BAJA, function () { dw.click(); }]; } if (!bSube || $$(".bva-sube,.bva-tab").some(ve) || caja.offsetParent && ve(caja)) return null; return [SUBE, FLECHA, function () { bSube.click(); }]; }
    return usado && dw && !ve(dw) ? ["Baixar Word", BAJA, function () { dw.click(); }] : null;
  }
  function mira() {
    if (!fijo) return; var f = $("footer"), e = mq.matches && !H.classList.contains("bvm-teclado") && !(f && f.getBoundingClientRect().top < innerHeight - 60) && !$("dialog[open]") ? estado() : null;
    if (e) { var k = e[0]; if (fijo.dataset.k !== k) { fijo.dataset.k = k; fijo.innerHTML = e[1]; fijo.appendChild(D.createTextNode(k)); } hace = e[2]; }
    fijo.hidden = !e;
  }
  function boton() {
    if (!$(".mob-sticky a,#rsesList") && !slug && !bSube && !$("#stApp,[id*=tudio]") && !/\/(tools|outils|ferramentas)\//.test(P)) return;
    fijo = crea("button", "bva-fijo no-print"); fijo.hidden = true; fijo.onclick = function () { if (hace) hace(); setTimeout(mira, 400); }; D.body.appendChild(fijo);
    var t = 0, pr = function () { if (t) return; t = requestAnimationFrame(function () { t = 0; mira(); }); };
    addEventListener("scroll", pr, { passive: true }); addEventListener("resize", pr); ["click", "input", "change", "focusout"].forEach(function (x) { D.addEventListener(x, function (e) { if ((x === "input" || x === "change") && e.isTrusted && e.target.closest && e.target.closest("main")) usado = !$(FI) || e.target.type === "file" || usado; setTimeout(mira, 260); }, true); });
    if ($(FI) == null) { var n = 0, z = setInterval(function () { mira(); if ($(FI) || ++n > 20) clearInterval(z); }, 300); }
    mira();
  }
  // Para el cierre común (bivec-final.js): si lo que se ve es un ejemplo, y cómo subir o pegar los datos propios
  window.BivecSubir = { ejemplo: function () { return !!(caja && bSube && ejemplo && caja.value.trim()); }, sube: function () { if (bSube) bSube.click(); }, pega: function () { if (!caja) return; var p = $('.wb-si-tab[data-mode="paste"]'); if (p) p.click(); caja.scrollIntoView({ block: "center", behavior: "smooth" }); caja.focus({ preventScroll: true }); caja.select(); } };
  function ya() { calculadora(); portal(); recibe(); boton(); }
  if (D.readyState !== "complete") D.addEventListener("DOMContentLoaded", ya); else ya();
})();

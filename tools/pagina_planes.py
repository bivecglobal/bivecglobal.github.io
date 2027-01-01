#!/usr/bin/env python3
"""Arma /planes/ (español). Toma cabecera y pie de /instituciones/ para no duplicar el menú.
Uso: python3 tools/pagina_planes.py"""
import html, json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
src = (R / "instituciones/index.html").read_text(encoding="utf8")
URL = "https://somosbivec.com/planes/"
TIT = "Planes y precios: tests, informes y empresas | BIVEC"
DES = "Tests, calculadoras y grupos de hasta 200 personas, gratis. Informe con tu logo por $3, carpeta para tu empresa por $29 o todo el año por $149."

FAQ = [
 ("¿Qué pasa cuando pago?", "Tu acceso se activa al momento. El informe de $3 se descarga ahí mismo, sin cuenta. El pase de $29 y Pro quedan guardados en tu cuenta."),
 ("¿Cómo se paga?", "Con tarjeta y en dólares. El cobro lo hace Creem, la empresa que vende en nuestro nombre y emite el recibo. Su página de pago está en inglés y pide correo, nombre y dirección. Nosotros no vemos tu tarjeta."),
 ("¿Se renueva solo?", "El informe de $3 y el pase de $29 son un solo pago. Pro se renueva cada año y puedes cancelarlo antes de la siguiente fecha."),
 ("¿Y si no era lo que necesitaba?", "Escribe a lab@somosbivec.com en los 14 días siguientes a la compra y te devolvemos todo el dinero."),
 ("¿Me dan factura de mi país?", "Recibes un recibo internacional en dólares. No es una factura electrónica del SRI (Ecuador) ni un CFDI (México). Consulta con tu contador si te sirve como gasto."),
 ("¿La carpeta garantiza pasar la inspección?", "No. Te entrega los documentos armados con tus resultados, pero un profesional habilitado tiene que revisarlos y firmarlos, y la empresa debe cumplir el plan."),
 ("Tengo más de 500 trabajadores", "Con Pro puedes evaluar hasta 2.000 personas por grupo. Si son más, escríbenos a lab@somosbivec.com."),
]
PAIS = [
 ("EC", "Ecuador", "Carpeta para el SUT", "Cuestionario oficial MDT-58 para hasta 500 trabajadores|Informe y plan anual en Word, con el logo de tu empresa|Excel con los indicadores que pide el SUT",
  "/riesgo-psicosocial-ecuador/", "Probar gratis con hasta 9 trabajadores", "/riesgo-psicosocial-ecuador/archivos/Ejemplo_Documento_Maestro_MDT58_SUT_60_Empleados_BIVEC.docx", "mdt58_b2b"),
 ("MX", "México", "Carpeta NOM-035", "Guías I, II y III para hasta 500 trabajadores|Informe de resultados en Word, con el logo de tu empresa|Excel de trabajo y programa de intervención",
  "/nom-035/", "Probar gratis con hasta 9 trabajadores", "/nom-035/archivos/Ejemplo_Informe_Maestro_NOM035_60_Empleados_BIVEC.docx", "nom035_b2b"),
 ("CO", "Colombia", "Carpeta Resolución 2764", "Programa de vigilancia en Word, a partir de tus resultados|Plan de intervención de 12 meses|Acta para el COPASST y Excel de seguimiento", "/riesgo-psicosocial-colombia/", "Armar el resumen gratis", "", "colombia_pve_b2b"),
 ("PE", "Perú", "Carpeta SUNAFIL", "Informe en Word, a partir de tus resultados CENSOPAS-COPSOQ|Matriz IPERC y plan anual de 12 meses|Acta para el comité y Excel de seguimiento", "/riesgo-psicosocial-peru/", "Armar el resumen gratis", "", "peru_sunafil_b2b"),
 ("CL", "Chile", "Carpeta CEAL-SM", "Informe en Word de las 12 dimensiones, a partir de tus resultados|Medidas y carta Gantt de 12 meses|Actas del Comité de Aplicación y Excel", "/riesgo-psicosocial-chile/", "Armar el resumen gratis", "", "chile_cealsm_b2b"),
 ("ES", "España", "Carpeta F-PSICO 4.1", "Informe en Word de los 9 factores, a partir de tus resultados|Planificación preventiva de 12 meses|Acta del Comité de Seguridad y Salud y Excel", "/riesgo-psicosocial-espana/", "Armar el resumen gratis", "", "espana_fpsico_b2b"),
]
e = html.escape
ul = lambda L: '<ul class="pl-l">' + "".join(f"<li>{x}</li>" for x in L) + "</ul>"
def panel(i, t, precio, que, lista, accion, nota, oculto=True):
    return f'''    <section class="pl-p" id="p-{i}" role="tabpanel" aria-labelledby="t-{i}" data-panel="{i}">
      <div class="pl-c"><h2>{t}</h2>{que}{lista}</div>
      <div class="pl-d"><p class="pl-precio">{precio}</p>{accion}<p class="pl-n">{nota}</p></div>
    </section>
'''
b = lambda plan, txt, mas="": f'<button type="button" class="btn" data-plan="{plan}"{mas}>{txt}</button>'
a = lambda u, txt, mas="": f'<a class="pl-a" href="{u}"{mas}>{txt}</a>'
P = PAIS[0]
opts = "".join(f'<option value="{p[0]}">{p[1]}</option>' for p in PAIS)
paneles = (
 panel("empresa", f'<span id="plTit">{P[2]}</span>', "$29 <small>una vez, por empresa</small>",
  f'<p class="pl-pais"><label for="plPais">País</label> <select id="plPais">{opts}</select></p>', f'<div id="plLista">{ul(P[3].split("|"))}</div>',
  b("study_pass", "Comprar la carpeta", ' id="plCompra"') + a(P[6], "Ver un ejemplo en Word", ' id="plEj" download') + a(P[4], P[5], ' id="plGratis"'),
  "Sin cobro por trabajador ni suscripción.") +
 panel("consultor", "Todas tus empresas, todo el año", "$149 <small>al año</small>", "",
  ul(["Carpetas sin límite para los 6 países", "Hasta 2.000 trabajadores por grupo", "Un espacio separado para cada cliente", "Tu logo en todos los informes"]),
  b("pro_annual", "Empezar con Pro"), "Desde la sexta empresa al año cuesta menos que comprar cada carpeta.") +
 panel("consulta", "Informe con tu logo y tu firma", "$3 <small>cada informe</small>", "",
  ul(["Word editable y PDF, sin la marca BIVEC", "Lo escribes y lo guardas gratis", "Pagas solo cuando lo descargas, sin crear cuenta"]),
  '<a class="btn" href="/evaluacion/">Elegir un test</a>' + f'<button type="button" class="pl-a" data-plan="pro_annual">Informes sin límite por $149 al año</button>',
  "El PDF con la marca BIVEC siempre es gratis. Desde 50 informes al año conviene Pro.") +
 panel("tesis", "Tu tesis, gratis", "$0 <small>siempre</small>", "",
  ul(["Tests y grupos de hasta 200 personas", "Excel listo para SPSS y Jamovi", "Calculadoras con la tabla APA 7 en Word", "Gráficos y análisis en Studio"]),
  '<a class="btn" href="/herramientas/">Abrir las calculadoras</a>' + a("/studio/", "Abrir Studio"),
  "¿Vas a publicar en una revista? Las figuras a 600 DPI con Word, R y Python cuestan $29, una vez. Se compran dentro de Studio, cuando tu gráfico ya está listo."))
si, no = "Sí", '<span class="pl-no">No</span>'
filas = [("Tests, resultados e informe PDF", si, si, si), ("Personas por grupo", "200 (tesis) · 25 (comercial)", "500, en un grupo", "2.000, en cada grupo"),
 ("Informe en Word con tu logo", "$3 cada uno", "En un estudio", "Sin límite"), ("Todos los informes en un .zip", no, "En un estudio", "Sin límite"),
 ("Carpeta para la inspección", "Prueba", "Una empresa", "Sin límite"), ("Figuras de Studio a 600 DPI", no, "En un trabajo", "Sin límite"), ("Cuándo pagas", "Nunca", "Una vez", "Cada año")]
tabla = "".join(f'<tr><th scope="row">{f[0]}</th><td>{f[1]}</td><td>{f[2]}</td><td>{f[3]}</td></tr>' for f in filas)
main = f'''<main id="main-content" data-medida="amplia">
  <h1>Casi todo es gratis. Pagas cuando entregas.</h1>
  <p class="pl-lead">Elige para qué lo necesitas y verás lo que te conviene.</p>
  <div class="pl">
    <div class="pl-t" role="tablist" aria-label="Para qué lo necesitas">
      <button type="button" role="tab" id="t-empresa" aria-controls="p-empresa" data-para="empresa" aria-selected="true">Mi empresa</button>
      <button type="button" role="tab" id="t-consultor" aria-controls="p-consultor" data-para="consultor" aria-selected="false">Asesoro empresas</button>
      <button type="button" role="tab" id="t-consulta" aria-controls="p-consulta" data-para="consulta" aria-selected="false">Mi consulta</button>
      <button type="button" role="tab" id="t-tesis" aria-controls="p-tesis" data-para="tesis" aria-selected="false">Mi tesis</button>
    </div>
{paneles}  </div>
  <p class="pl-g">Te devolvemos el dinero en los primeros 14 días. <a href="#proforma">¿Necesitas una proforma para Compras?</a></p>

  <section class="pl-s" id="comparar"><h2>Qué incluye cada opción</h2>
    <div class="pl-tw" tabindex="0" role="group" aria-label="Qué incluye cada opción"><table class="pl-tb"><caption class="sr-only">Qué incluye cada opción</caption>
      <thead><tr><td></td><th scope="col">Gratis</th><th scope="col">Pase, $29</th><th scope="col">Pro, $149</th></tr></thead><tbody>{tabla}</tbody></table></div>
  </section>

  <section class="pl-s" id="dudas"><h2>Antes de pagar</h2>
    {"".join(f"<details><summary>{e(q)}</summary><p>{e(r)}</p></details>" for q, r in FAQ)}
    <p class="pl-m">Más detalle en <a href="/terminos/">Términos</a> y <a href="/privacidad/">Privacidad</a>. Si eres colegio o universidad, mira <a href="/instituciones/">la página para instituciones</a>.</p>
  </section>

  <section class="pl-s" id="proforma"><h2>Proforma en PDF</h2>
    <p class="pl-m">Para pedir aprobación en Compras o Tesorería. Se crea en tu navegador y vale 30 días.</p>
    <form class="pl-f" id="plForm"><label>Empresa o institución<input id="pfOrg" type="text" maxlength="110" autocomplete="organization" required></label><label>RUC, RFC, NIT o CIF<input id="pfTax" type="text" maxlength="40"></label><label>Plan<select id="pfPlan"><option value="29">Pase o carpeta, $29 una vez</option><option value="149">Pro, $149 al año</option></select></label><button class="btn" type="submit">Descargar proforma</button></form>
    <p class="pl-m" id="pfMsg" role="status"></p>
  </section>
</main>
'''
css = '''<style>
    @font-face { font-family:"InterFallback"; src:local("Arial"); size-adjust:107%; ascent-override:90%; descent-override:22%; line-gap-override:0%; }
    :root { --bg:#FFFFFF; --surface:#FFFFFF; --subtle:#F8FAFC; --ink:#0F172A; --muted:#475569; --muted-2:#64748B; --line:#E2E8F0; --line-strong:#CBD5E1; --brand:#142B47; --brand-h:#0D1E33; --brand-soft:#F1F5F9; --ok:#0F766E; --ok-soft:#ECFDF5; --font-sans:"Inter","InterFallback",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; }
    *, *::before, *::after { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family:var(--font-sans); line-height:1.58; -webkit-font-smoothing:antialiased; }
    a { color:inherit; text-decoration:none; }
    main { max-width:1000px; margin:0 auto; padding:2.5rem 1.25rem 4.25rem; }
    .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; }
    .pl-lead { color:var(--muted); font-size:1.0625rem; margin:0 0 1.5rem; }
    .pl { border:1px solid var(--line-strong); border-radius:16px; overflow:hidden; }
    .pl-t { display:grid; grid-template-columns:repeat(4,1fr); border-bottom:1px solid var(--line-strong); }
    .pl-t button { appearance:none; border:0; border-right:1px solid var(--line); background:var(--subtle); color:var(--muted); font:inherit; font-weight:600; min-height:56px; padding:.5rem .75rem; cursor:pointer; }
    .pl-t button:last-child { border-right:0; }
    .pl-t button[aria-selected="true"] { background:var(--surface); color:var(--ink); box-shadow:inset 0 3px 0 var(--ok); }
    .pl-p { display:grid; grid-template-columns:1.45fr 1fr; }
    .pl-js .pl-p[hidden] { display:none; }
    .pl-p + .pl-p { border-top:1px solid var(--line); }
    .pl-c, .pl-d { padding:1.75rem; }
    .pl-d { border-left:1px solid var(--line); display:flex; flex-direction:column; align-items:stretch; }
    .pl-p h2 { margin:0 0 .75rem; font-size:1.5rem; line-height:1.2; letter-spacing:-.02em; }
    .pl-pais { display:flex !important; align-items:center; gap:.6rem; margin:0 0 1rem; font-size:.9375rem; color:var(--muted); }
    .pl select, .pl-f select, .pl-f input { font:inherit; font-size:1rem; min-height:44px; border:1px solid var(--line-strong); border-radius:10px; background:var(--surface); color:var(--ink); padding:.4rem .7rem; }
    .pl-pais select { margin:0 !important; }
    .pl-l { margin:0; padding:0; list-style:none; }
    .pl-l li { position:relative; padding:.4rem 0 .4rem 1.6rem; }
    .pl-l li::before { content:""; position:absolute; left:.2rem; top:.85rem; width:.7rem; height:.36rem; border-left:2px solid var(--ok); border-bottom:2px solid var(--ok); transform:rotate(-45deg); }
    .pl-precio { margin:0 0 1rem; font-size:2.5rem; font-weight:700; line-height:1; letter-spacing:-.03em; }
    .pl-precio small { display:block; margin-top:.5rem; font-size:.9375rem; font-weight:500; letter-spacing:0; color:var(--muted); }
    .btn { display:inline-flex; align-items:center; justify-content:center; min-height:48px; padding:.6rem 1.2rem; border:1px solid var(--brand); border-radius:12px; background:var(--brand); color:#fff; font:inherit; font-weight:600; cursor:pointer; text-align:center; }
    .btn:hover { background:var(--brand-h); }
    .pl-a { display:block; width:100%; min-height:44px; padding:.65rem 0 0; border:0; background:none; color:var(--ok); font:inherit; font-size:.9375rem; font-weight:600; text-align:center; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
    .pl-a[hidden] { display:none; }
    .pl-n { margin:auto 0 0; padding-top:1rem; font-size:.875rem; color:var(--muted); }
    .pl-g, .pl-m { color:var(--muted); font-size:.9375rem; margin:1rem 0 0; }
    .pl-g a, .pl-m a { color:var(--ok); font-weight:600; text-decoration:underline; text-underline-offset:3px; }
    .pl-s { margin-top:3.25rem; scroll-margin-top:5rem; }
    .pl-s > h2 { margin:0 0 .75rem; font-size:1.5rem; letter-spacing:-.02em; }
    .pl-tb { width:100%; border-collapse:collapse; font-size:.9375rem; }
    .pl-tb th, .pl-tb td { padding:.8rem .6rem; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
    .pl-tb tbody th { font-weight:500; width:38%; padding-left:0; }
    .pl-no { color:var(--muted); }
    .pl-s details { border-bottom:1px solid var(--line); }
    .pl-s summary { cursor:pointer; font-weight:600; padding:.95rem 0; min-height:48px; }
    .pl-s details p { margin:0; padding:0 0 1.1rem; color:var(--muted); max-width:68ch; }
    .pl-f { display:grid; grid-template-columns:1.4fr 1fr 1.2fr auto; gap:.75rem; align-items:end; margin-top:1rem; }
    .pl-f label { display:grid; gap:.3rem; font-size:.875rem; font-weight:600; min-width:0; }
    .pl-f input, .pl-f select { width:100%; }
    @media (max-width:760px) {
      main { padding:1.5rem 1rem 3.5rem; }
      .pl-t { grid-template-columns:1fr 1fr; }
      .pl-t button { min-height:52px; } .pl-t button:nth-child(2) { border-right:0; } .pl-t button:nth-child(-n+2) { border-bottom:1px solid var(--line); }
      .pl-p { grid-template-columns:1fr; } .pl-c { padding:1.35rem 1.15rem .35rem; } .pl-d { border-left:0; padding:.9rem 1.15rem 1.35rem; }
      .pl-precio { font-size:2.125rem; margin-bottom:.85rem; } .pl-precio small { display:inline; margin-left:.35rem; }
      .pl-tb { font-size:.875rem; } .pl-tb th, .pl-tb td { padding:.7rem .4rem; } .pl-tb tbody th { width:34%; }
      .pl-lead { margin-bottom:1rem; } .pl-c { padding-top:1.1rem; } .pl-p h2 { margin-bottom:.5rem; font-size:1.375rem; } .pl-pais { margin-bottom:.5rem; } .pl-l li { padding:.28rem 0 .28rem 1.6rem; } .pl-l li::before { top:.72rem; }
      .pl-tb tbody tr > td.bvt-m2 { grid-column:span 2 !important; }
      .pl-f { grid-template-columns:1fr; }
    }
  </style>'''
js = '''<script src="/shared/bivec-paywall.js?v=@V@" defer></script>
<script>(function(){
  var P=@P@, pl=document.querySelector(".pl"), T=[].slice.call(pl.querySelectorAll("[data-para]")), S=[].slice.call(pl.querySelectorAll("[data-panel]")), q=new URLSearchParams(location.search), sel=document.getElementById("plPais");
  pl.classList.add("pl-js");
  function ve(k,foco){T.forEach(function(t){var on=t.dataset.para===k;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(on&&foco)t.focus()});S.forEach(function(s){s.hidden=s.dataset.panel!==k})}
  function pais(c){var p=P[c]||P.EC;sel.value=P[c]?c:"EC";document.getElementById("plTit").textContent=p.t;document.getElementById("plLista").innerHTML='<ul class="pl-l">'+p.l.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul>";var e=document.getElementById("plEj");e.hidden=!p.e;if(p.e)e.href=p.e;var g=document.getElementById("plGratis");g.href=p.g;g.textContent=p.gt}
  function zona(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone||"";if(/Guayaquil|Galapagos/.test(z))return"EC";if(/Bogota/.test(z))return"CO";if(/Lima/.test(z))return"PE";if(/Santiago|Punta_Arenas|Easter/.test(z))return"CL";if(/Madrid|Canary|Ceuta/.test(z))return"ES";if(/Mexico_City|Monterrey|Merida|Cancun|Tijuana|Hermosillo|Chihuahua|Mazatlan|Matamoros|Ojinaga|Ciudad_Juarez|Bahia_Banderas/.test(z))return"MX"}catch(x){}return"EC"}
  function pon(k){try{var u=new URL(location.href);u.searchParams.set("para",k);if(k==="empresa")u.searchParams.set("pais",sel.value);else u.searchParams.delete("pais");history.replaceState(history.state,"",u)}catch(x){}}
  var ini=q.get("para"); pais((q.get("pais")||"").toUpperCase()||zona()); ve(T.some(function(t){return t.dataset.para===ini})?ini:"empresa");
  T.forEach(function(t,i){t.addEventListener("click",function(){ve(t.dataset.para);pon(t.dataset.para)});t.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;e.preventDefault();var n=T[(i+d+T.length)%T.length];ve(n.dataset.para,1);pon(n.dataset.para)})});
  sel.addEventListener("change",function(){pais(sel.value);pon("empresa")});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-plan]");if(!b||!window.BivecPaywall)return;var k=b.dataset.plan,emp=b.id==="plCompra",p=P[sel.value];
    window.BivecPaywall.open({trigger:emp?p.k:"account_plan",preferredPlan:k,lockPlan:true,source:emp?"planes_es_"+sel.value.toLowerCase():"planes_es",onUnlocked:function(){location.href=emp&&!p.a?p.g:k==="pro_annual"?"/app/":"/app/?nueva=group&unlocked=1"+(emp?"&inst="+(sel.value==="MX"?"nom035":"mdt58"):"")}})});
  document.getElementById("plForm").addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("pfMsg"),v=document.getElementById("pfPlan").value;if(!window.BivecPaywall||!window.BivecPaywall.downloadProformaPdf)return;m.textContent="Preparando…";
    Promise.resolve(window.BivecPaywall.downloadProformaPdf({plan:v==="149"?"pro_annual":"study_pass",org:document.getElementById("pfOrg").value,tax:document.getElementById("pfTax").value,price:v,desc:v==="149"?"BIVEC Pro Anual (grupos, informes y carpetas sin límite)":"Pase de Estudio o Carpeta para una empresa (pago único)"})).then(function(){m.textContent="Proforma descargada."},function(){m.textContent="No se pudo crear. Inténtalo otra vez."})});
})();</script>
</body>
</html>
'''
data = {p[0]: dict(t=p[2], l=p[3].split("|"), g=p[4], gt=p[5], e=p[6], k=p[7], a=1 if p[0] in ("EC", "MX") else 0) for p in PAIS}
ver = re.search(r"bivec-paywall\.js\?v=([0-9a-z]+)", src)[1]
js = js.replace("@V@", ver).replace("@P@", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
ld = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Inicio", "item": "https://somosbivec.com/"}, {"@type": "ListItem", "position": 2, "name": "Planes y precios", "item": URL}]},
 {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "es", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in FAQ]},
 {"@context": "https://schema.org", "@type": "Service", "name": "BIVEC Open Lab", "serviceType": "Tests psicológicos, informes y evaluación psicosocial", "url": URL, "provider": {"@type": "Organization", "name": "BIVEC Open Lab", "url": "https://somosbivec.com/"},
  "offers": [{"@type": "Offer", "name": n, "price": p, "priceCurrency": "USD", "url": URL} for n, p in (("Gratis", "0"), ("Informe con tu logo", "3"), ("Pase de Estudio o carpeta para una empresa", "29"), ("BIVEC Pro, un año", "149"))]}]
head, resto = src.split("</head>", 1)
head = re.sub(r'(?s)<script type="application/ld\+json">.*?</script>\s*', "", head)
head = re.sub(r"(?s)<style>.*?</style>", lambda m: css, head, count=1)
head = re.sub(r"<title>.*?</title>", f"<title>{TIT}</title>", head)
head = re.sub(r'\s*<link rel="alternate" hreflang="[^>]*>', "", head)
alt = "".join(f'\n  <link rel="alternate" hreflang="{h}" href="https://somosbivec.com{u}" />' for h, u in (("es", "/planes/"), ("pt-BR", "/pt/planos/"), ("pt", "/pt/planos/"), ("en", "/en/plans/"), ("fr", "/fr/tarifs/"), ("x-default", "/planes/")))
head = re.sub(r'<link rel="canonical"[^>]*>', f'<link rel="canonical" href="{URL}" />{alt}', head)
for k, v in (("og:title", TIT), ("twitter:title", TIT), ("description", DES), ("og:description", DES), ("twitter:description", DES), ("og:url", URL), ("og:image", "https://somosbivec.com/og-bivec.png"), ("twitter:image", "https://somosbivec.com/og-bivec.png"), ("og:image:alt", TIT), ("twitter:image:alt", TIT)):
    head = re.sub(rf'(<meta (?:name|property)="{re.escape(k)}" content=")[^"]*"', lambda m: m[1] + e(v) + '"', head)
head = re.sub(r'\s*<script src="\.\./shared/bivec-paywall\.js[^>]*></script>', "", head)
head += "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(",", ":")) + "</script>\n" for x in ld)
i = resto.index("<main"); f = resto.index("</main>") + 7
fin = resto.index("<!-- BIVEC:FOOTER:END -->") + len("<!-- BIVEC:FOOTER:END -->")
out = head + "</head>" + resto[:i] + main + resto[f:fin] + "\n\n" + js
(R / "planes").mkdir(exist_ok=True)
(R / "planes/index.html").write_text(out, encoding="utf8")
print("planes/index.html", len(out), ver)

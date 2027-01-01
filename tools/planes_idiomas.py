#!/usr/bin/env python3
"""Pasa el diseño de /planes/ a /en/plans/, /pt/planos/ y /fr/tarifs/. Conserva su cabecera, su pie y sus preguntas.
Uso: python3 tools/planes_idiomas.py (después de pagina_planes.py)"""
import re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
es = (R / "planes/index.html").read_text(encoding="utf8")
css = re.search(r"<style>\s*@font-face \{ font-family:\"InterFallback\".*?</style>", es, re.S)[0]
css = css.replace(".pl-t { display:grid; grid-template-columns:repeat(4,1fr);", ".pl-t { display:grid; grid-template-columns:repeat(3,1fr);")
css = css.replace(".pl-t { grid-template-columns:1fr 1fr; }", ".pl-t { grid-template-columns:repeat(3,1fr); }").replace(" .pl-t button:nth-child(2) { border-right:0; } .pl-t button:nth-child(-n+2) { border-bottom:1px solid var(--line); }", " .pl-t button { padding:.4rem; }")
T = {
"en": dict(f="en/plans", src="en", cta="/en/account/", h="Almost everything is free. You pay when you deliver.", s="Choose what you need it for and see what fits.", w="What you need it for",
 p=[("practice", "My practice", "A report with your logo and signature", "$5 <small>per report</small>", ["Editable Word file and PDF, without the BIVEC mark", "Write it and save it for free", "You pay only when you download, no account needed"],
     [("a", "/en/tests/", "Choose a test"), ("p", "pro_annual", "Unlimited reports for $149 a year")], "The PDF with the BIVEC mark is always free. From 30 reports a year, Pro costs less."),
    ("research", "My research", "Your thesis, free", "$0 <small>always</small>", ["Tests with a PDF report and a CSV file", "Calculators with the APA 7 table in Word", "Charts and analysis in Studio"],
     [("a", "/en/tools/", "Open the calculators"), ("l", "/en/studio/", "Open Studio"), ("p", "study_pass", "Journal figures for one study, $29 once")], "The $29 pass adds 600 DPI figures with Word, R and Python, and Word reports with your logo for that study."),
    ("team", "My team", "Everything, all year", "$149 <small>a year</small>", ["Unlimited Word and PDF reports with your logo", "Unlimited publication kits in Studio", "Works on all your devices"],
     [("b", "pro_annual", "Get Pro")], "It renews each year. You can cancel before the next date.")],
 g='Your money back within 14 days. <a href="#proforma">Need a quote for your institution?</a>', c="What each option includes", th=("Free", "Pass, $29", "Pro, $149"),
 r=[("Tests, results and PDF report", "Yes", "Yes", "Yes"), ("Word report with your logo", "$5 each", "For one study", "Unlimited"), ("Publication kit (TIFF, SVG, Word, R, Python)", "", "For one study", "Unlimited"), ("When you pay", "Never", "Once", "Every year")], no="No",
 m='More detail in <a href="/en/terms/">Terms</a> and <a href="/en/privacy/">Privacy</a>.', qh="Before you pay", ph="Quote in PDF", pp="To request approval from your institution. It is created in your browser.", l=("Company or institution", "Tax ID or VAT (optional)", "Plan", "Pass, $29 once", "Pro, $149 a year", "Download quote"), ok="Quote downloaded.", ko="It could not be created. Please try again.", d=("BIVEC One-Time Study Pass", "BIVEC Pro, one year")),
"pt": dict(f="pt/planos", src="pt", cta="/pt/conta/", h="Quase tudo é grátis. Você paga quando entrega.", s="Escolha para que você precisa e veja o que combina com você.", w="Para que você precisa",
 p=[("practice", "Meu consultório", "Relatório com seu logo e sua assinatura", "$3 <small>por relatório</small>", ["Word editável e PDF, sem a marca BIVEC", "Você escreve e salva de graça", "Paga só quando baixa, sem criar conta"],
     [("a", "/pt/avaliacao/", "Escolher um teste"), ("p", "pro_annual", "Relatórios sem limite por $149 ao ano")], "O PDF com a marca BIVEC é sempre grátis. A partir de 50 relatórios por ano, o Pro sai mais barato."),
    ("research", "Meu TCC", "Seu TCC, grátis", "$0 <small>sempre</small>", ["Testes com relatório em PDF e arquivo CSV", "Calculadoras com a tabela APA 7 em Word", "Gráficos e análises no Studio"],
     [("a", "/pt/ferramentas/", "Abrir as calculadoras"), ("l", "/pt/studio/", "Abrir o Studio"), ("p", "study_pass", "Figuras para revista em um estudo, $29 uma vez")], "O passe de $29 acrescenta figuras em 600 DPI com Word, R e Python, e relatórios Word com seu logo nesse estudo."),
    ("team", "Minha equipe", "Tudo, o ano inteiro", "$149 <small>por ano</small>", ["Relatórios Word e PDF com seu logo, sem limite", "Pacotes de publicação sem limite no Studio", "Funciona em todos os seus aparelhos"],
     [("b", "pro_annual", "Assinar o Pro")], "Renova a cada ano. Você pode cancelar antes da próxima data.")],
 g='Devolvemos o dinheiro nos primeiros 14 dias. <a href="#proforma">Precisa de um orçamento para sua instituição?</a>', c="O que cada opção inclui", th=("Grátis", "Passe, $29", "Pro, $149"),
 r=[("Testes, resultados e relatório PDF", "Sim", "Sim", "Sim"), ("Relatório Word com seu logo", "$3 cada", "Em um estudo", "Sem limite"), ("Pacote de publicação (TIFF, SVG, Word, R, Python)", "", "Em um estudo", "Sem limite"), ("Quando você paga", "Nunca", "Uma vez", "Todo ano")], no="Não",
 m='Mais detalhes em <a href="/pt/termos/">Termos</a> e <a href="/pt/privacidade/">Privacidade</a>.', qh="Antes de pagar", ph="Orçamento em PDF", pp="Para pedir aprovação na sua instituição. É criado no seu navegador.", l=("Empresa ou instituição", "CNPJ ou CPF (opcional)", "Plano", "Passe, $29 uma vez", "Pro, $149 por ano", "Baixar orçamento"), ok="Orçamento baixado.", ko="Não foi possível criar. Tente de novo.", d=("BIVEC Passe de Estudo (pagamento único)", "BIVEC Pro, um ano")),
"fr": dict(f="fr/tarifs", src="fr", cta="/fr/compte/", h="Presque tout est gratuit. Vous payez quand vous livrez.", s="Choisissez votre usage et voyez ce qui vous convient.", w="Votre usage",
 p=[("practice", "Mon cabinet", "Un rapport avec votre logo et votre signature", "5 $ <small>par rapport</small>", ["Word modifiable et PDF, sans la marque BIVEC", "Vous l’écrivez et l’enregistrez gratuitement", "Vous payez seulement au téléchargement, sans compte"],
     [("a", "/fr/tests/", "Choisir un test"), ("p", "pro_annual", "Rapports sans limite pour 149 $ par an")], "Le PDF avec la marque BIVEC est toujours gratuit. À partir de 30 rapports par an, Pro coûte moins cher."),
    ("research", "Mon mémoire", "Votre mémoire, gratuit", "0 $ <small>toujours</small>", ["Tests avec rapport PDF et fichier CSV", "Calculateurs avec le tableau APA 7 en Word", "Graphiques et analyses dans Studio"],
     [("a", "/fr/outils/", "Ouvrir les calculateurs"), ("l", "/fr/studio/", "Ouvrir Studio"), ("p", "study_pass", "Figures pour une revue, 29 $ une fois")], "Le pass à 29 $ ajoute des figures en 600 DPI avec Word, R et Python, et des rapports Word avec votre logo pour cette étude."),
    ("team", "Mon équipe", "Tout, toute l’année", "149 $ <small>par an</small>", ["Rapports Word et PDF avec votre logo, sans limite", "Packs de publication sans limite dans Studio", "Sur tous vos appareils"],
     [("b", "pro_annual", "Prendre Pro")], "Renouvelé chaque année. Vous pouvez annuler avant la date suivante.")],
 g='Remboursement sous 14 jours. <a href="#proforma">Besoin d’un devis pour votre établissement ?</a>', c="Ce que comprend chaque option", th=("Gratuit", "Pass, 29 $", "Pro, 149 $"),
 r=[("Tests, résultats et rapport PDF", "Oui", "Oui", "Oui"), ("Rapport Word avec votre logo", "5 $ chacun", "Pour une étude", "Sans limite"), ("Pack de publication (TIFF, SVG, Word, R, Python)", "", "Pour une étude", "Sans limite"), ("Quand vous payez", "Jamais", "Une fois", "Chaque année")], no="Non",
 m='Plus de détails dans les <a href="/fr/conditions/">Conditions</a> et la page <a href="/fr/confidentialite/">Confidentialité</a>.', qh="Avant de payer", ph="Devis en PDF", pp="Pour demander l’accord de votre établissement. Il est créé dans votre navigateur.", l=("Entreprise ou établissement", "SIRET ou TVA (facultatif)", "Formule", "Pass, 29 $ une fois", "Pro, 149 $ par an", "Télécharger le devis"), ok="Devis téléchargé.", ko="Création impossible. Réessayez.", d=("BIVEC Pass Étude (paiement unique)", "BIVEC Pro, un an")),
}
def accion(k, u, t):
    return {"a": f'<a class="btn" href="{u}">{t}</a>', "l": f'<a class="pl-a" href="{u}">{t}</a>', "b": f'<button type="button" class="btn" data-plan="{u}">{t}</button>', "p": f'<button type="button" class="pl-a" data-plan="{u}">{t}</button>'}[k]
JS = '''<script>(function(){
  var pl=document.querySelector(".pl"),T=[].slice.call(pl.querySelectorAll("[data-para]")),S=[].slice.call(pl.querySelectorAll("[data-panel]")),ini=new URLSearchParams(location.search).get("for");
  pl.classList.add("pl-js");
  function ve(k,foco){T.forEach(function(t){var on=t.dataset.para===k;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(on&&foco)t.focus()});S.forEach(function(s){s.hidden=s.dataset.panel!==k})}
  function pon(k){try{var u=new URL(location.href);u.searchParams.set("for",k);history.replaceState(history.state,"",u)}catch(x){}}
  ve(T.some(function(t){return t.dataset.para===ini})?ini:"practice");
  T.forEach(function(t,i){t.addEventListener("click",function(){ve(t.dataset.para);pon(t.dataset.para)});t.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;e.preventDefault();var n=T[(i+d+T.length)%T.length];ve(n.dataset.para,1);pon(n.dataset.para)})});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-plan]");if(!b||!window.BivecPaywall)return;var p=b.dataset.plan;window.BivecPaywall.open({trigger:p==="pro_annual"?"account_plan":"study_pass",preferredPlan:p,lockPlan:true,source:"planes_@L@",onUnlocked:function(){location.href="@C@"}})});
  document.getElementById("plForm").addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("pfMsg"),pro=document.getElementById("pfPlan").value==="149";if(!window.BivecPaywall||!window.BivecPaywall.downloadProformaPdf)return;
    Promise.resolve(window.BivecPaywall.downloadProformaPdf({plan:pro?"pro_annual":"study_pass",org:document.getElementById("pfOrg").value,tax:document.getElementById("pfTax").value,price:pro?"149":"29",desc:pro?"@D1@":"@D0@"})).then(function(){m.textContent="@OK@"},function(){m.textContent="@KO@"})});
})();</script>
'''
for l, t in T.items():
    f = R / t["f"] / "index.html"; s = f.read_text(encoding="utf8")
    i, j = s.index("<main"), s.index("</main>") + 7; viejo = s[i:j]
    faq = re.findall(r'<details(?: class="acc-box")?><summary>(.*?)(?:<span class="acc-plus".*?</span>)?</summary>(?:<div class="acc-body">)?<p>(.*?)</p>', viejo, re.S)
    assert len(faq) >= 4, l
    tabs = "".join(f'<button type="button" role="tab" id="t-{p[0]}" aria-controls="p-{p[0]}" data-para="{p[0]}" aria-selected="{"true" if n == 0 else "false"}">{p[1]}</button>' for n, p in enumerate(t["p"]))
    pan = "".join(f'''    <section class="pl-p" id="p-{p[0]}" role="tabpanel" aria-labelledby="t-{p[0]}" data-panel="{p[0]}">
      <div class="pl-c"><h2>{p[2]}</h2><ul class="pl-l">{"".join(f"<li>{x}</li>" for x in p[4])}</ul></div>
      <div class="pl-d"><p class="pl-precio">{p[3]}</p>{"".join(accion(*a) for a in p[5])}<p class="pl-n">{p[6]}</p></div>
    </section>
''' for p in t["p"])
    no = f'<span class="pl-no">{t["no"]}</span>'
    fil = "".join(f'<tr><th scope="row">{r[0]}</th>' + "".join(f"<td>{x or no}</td>" for x in r[1:]) + "</tr>" for r in t["r"])
    L = t["l"]
    main = f'''<main id="main-content" data-medida="amplia">
  <h1>{t["h"]}</h1>
  <p class="pl-lead">{t["s"]}</p>
  <div class="pl">
    <div class="pl-t" role="tablist" aria-label="{t["w"]}">{tabs}</div>
{pan}  </div>
  <p class="pl-g">{t["g"]}</p>

  <section class="pl-s" id="planes"><h2>{t["c"]}</h2>
    <div class="pl-tw" tabindex="0" role="group" aria-label="{t["c"]}"><table class="pl-tb"><caption class="sr-only">{t["c"]}</caption>
      <thead><tr><td></td>{"".join(f'<th scope="col">{x}</th>' for x in t["th"])}</tr></thead><tbody>{fil}</tbody></table></div>
  </section>

  <section class="pl-s"><h2>{t["qh"]}</h2>
    {"".join(f"<details><summary>{q.strip()}</summary><p>{a}</p></details>" for q, a in faq)}
    <p class="pl-m">{t["m"]}</p>
  </section>

  <section class="pl-s" id="proforma"><h2>{t["ph"]}</h2>
    <p class="pl-m">{t["pp"]}</p>
    <form class="pl-f" id="plForm"><label>{L[0]}<input id="pfOrg" type="text" maxlength="110" autocomplete="organization" required></label><label>{L[1]}<input id="pfTax" type="text" maxlength="40"></label><label>{L[2]}<select id="pfPlan"><option value="29">{L[3]}</option><option value="149">{L[4]}</option></select></label><button class="btn" type="submit">{L[5]}</button></form>
    <p class="pl-m" id="pfMsg" role="status"></p>
  </section>
</main>'''
    s = s[:i] + main + s[j:]
    s = re.sub(r"<style>\s*@font-face \{ font-family:\"InterFallback\".*?</style>", lambda m: css, s, count=1, flags=re.S)
    s = re.sub(r"<style>\.pr\{.*?</style>", "", s, count=1, flags=re.S)
    js = JS.replace("@L@", l).replace("@C@", t["cta"]).replace("@D0@", t["d"][0]).replace("@D1@", t["d"][1]).replace("@OK@", t["ok"]).replace("@KO@", t["ko"])
    k = s.index("<script", s.index("bivec-paywall.js", s.index("</footer>")))
    s = s[:k] + js + "</body>\n</html>\n"
    f.write_text(s, encoding="utf8"); print(t["f"], len(faq))

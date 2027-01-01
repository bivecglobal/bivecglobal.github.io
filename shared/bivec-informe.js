/* BIVEC · Informe profesional, una sola línea para todos los tests (la del informe Big Five).
   Un mismo documento se ve, se edita y sale en Word o PDF:
     BivecInforme.abrir(modelo, { pro, alPagar, aviso })   vista previa editable
     BivecInforme.pdf(modelo, { guardar })                 hoja de perfil en PDF
   Todo ocurre en el navegador: nada de lo que se escribe aquí se envía a BIVEC. El QR solo registra una huella sin datos (bivec-sello.js).
   Los puntajes, tablas y gráficos no se editan; los textos sí. */
(function (global) {
  "use strict";
  if (global.BivecInforme) return;

  var NAVY = "1E3A5F", INK = "1B2430", MUTED = "5C6878", SOFT = "F4F7FA", LINE = "DAE1EA", BANDA = "E8EEF6", AVISO = "FFF3C4";
  var K_PROF = "bivec:informe_prof";
  // Cómo se llama el registro que acompaña a la firma en cada país.
  var REG = { BR: "Registro profissional (CRP)", PT: "Cédula profissional (OPP)", EC: "Registro profesional", MX: "Cédula profesional", CO: "Tarjeta profesional", PE: "N.º de colegiatura (C.Ps.P.)", CL: "Registro profesional", ES: "N.º de colegiado/a", AR: "Matrícula profesional", UY: "Registro profesional", BO: "Matrícula profesional", PY: "Registro profesional", VE: "N.º de colegiado/a (FPV)", CR: "Código profesional (CPPCR)", GT: "N.º de colegiado/a", HN: "N.º de colegiado/a", SV: "N.º de junta (JVPP)", NI: "Registro profesional", PA: "Idoneidad profesional", DO: "Exequátur / N.º de colegiado", PR: "Licencia profesional", CU: "Registro profesional", GQ: "Registro profesional", US: "License number" };
  var REG_PT = { BR: "Registro profissional (CRP)", PT: "Cédula profissional (OPP)", AO: "Registro profissional", MZ: "Registro profissional", CV: "Registro profissional", XX: "Registro profissional" };
  var PAIS = { BR: "Brasil", PT: "Portugal", AR: "Argentina", BO: "Bolivia", CL: "Chile", CO: "Colombia", CR: "Costa Rica", CU: "Cuba", DO: "República Dominicana", EC: "Ecuador", SV: "El Salvador", ES: "España", US: "Estados Unidos", GT: "Guatemala", GQ: "Guinea Ecuatorial", HN: "Honduras", MX: "México", NI: "Nicaragua", PA: "Panamá", PY: "Paraguay", PE: "Perú", PR: "Puerto Rico", UY: "Uruguay", VE: "Venezuela" };
  var PAIS_PT = { BR: "Brasil", PT: "Portugal", AO: "Angola", MZ: "Moçambique", CV: "Cabo Verde", GW: "Guiné-Bissau", TL: "Timor-Leste", XX: "Outro país" };
  var XI = (typeof window !== "undefined" && window.BIVEC_INFORME_I18N) || null; // inglés y francés
  if (XI) { REG = {}; PAIS = XI.paises; }
  function isPt(m) {
    if (m && /^pt/i.test(m.lang || "")) return true;
    if (global.BivecI18n && typeof global.BivecI18n.getLang === "function") return global.BivecI18n.getLang() === "pt";
    if (typeof location !== "undefined" && /^\/pt(\/|$)/.test(location.pathname || "")) return true;
    return !!(typeof document !== "undefined" && /^pt/i.test((document.documentElement && document.documentElement.lang) || ""));
  }
  function paisesDe(pt) { return XI ? XI.paises : pt ? PAIS_PT : PAIS; }
  var regLbl = function (p, pt) { return XI ? XI.reg : pt ? (REG_PT[p] || "Registro profissional") : (REG[p] || "Registro profesional"); };
  function L(pt) {
    if (XI) return XI.ui;
    return pt ? {
      xEsc: "Escala", xPun: "Pontuação", xMax: "Máximo", xRes: "Resultado", xHoja: "Resultado", xResp: "Respostas", xComp: "Verificar", xCod: "Código", xEnl: "Link", xTxt: "Abra o link e compare as pontuações com as deste arquivo. A BIVEC não recebe nomes nem pontuações.", xSin: "Não foi possível criar o código. Baixe o arquivo de novo com conexão à internet.",
      datBtn: "Dados e logo", sinDat: "Sem nome de profissional nem assinatura.", conDat: "Assina: ", ponDat: "Adicionar dados", camDat: "Alterar dados", persona: "Pessoa avaliada (opcional)", soyPro: "Sou profissional: incluir meu nome e assinatura", proAviso: "Escreva seu nome para que a assinatura apareça.", listoDat: "Atualizar PDF", misLogos: "Meus logos salvos", ponFirma: "Adicionar minha assinatura",
      edTab: "Editar e Word", guardarB: "Salvar", ribDir: "Escreva, coloque seu logo e salve grátis. Você só paga quando quiser baixar em Word e PDF.", prepPdf: "Preparando seu PDF…", noVista: "Não foi possível mostrar a prévia, mas você pode baixar o PDF com o botão.", guard30: "Salvo neste navegador (30 dias). Volte a esta página ou à Minha conta para continuar editando.", noGuard: "Não foi possível salvar neste navegador.", alejar: "Afastar", ampliar: "Aproximar",
      svTitPag: "Seu relatório pago segue salvo aqui (30 dias)", svTitBor: "Rascunho salvo neste navegador (30 dias)", svTitCta: "Relatórios salvos neste navegador (30 dias)", svBadgePag: "Pago · Word e PDF", svBadgeBor: "Rascunho", svNota: "Por privacidade clínica (0-PII), fica salvo apenas neste dispositivo. Baixe o Word (.docx) para editar em outro aparelho.", svAbrir: "Continuar editando / Word e PDF", svAbrirBor: "Continuar editando", svQuitar: "Remover", svBorrado: "Relatório removido deste navegador.",
      cerrar: "Fechar", pdfGratis: "PDF grátis", tuMarcaWord: "Sua marca + Word", logoFirma: "Logo e assinatura",
      bajarPdf: "Baixar PDF", bajarPdfGratis: "Baixar PDF grátis", desbloquear: "Desbloquear Word + PDF",
      confidencial: "Confidencial", docConf: "Relatório confidencial", completar: "Preencher", completarDe: "Preencher: ",
      completarNom: "[Preencher: nome do profissional]", completarBox: "[Preencher]",
      firmaResp: "Assinatura responsável", nomProf: "Nome do profissional", porCompletar: "a preencher",
      fechaEmision: "Data de emissão: ", escanea1: "Escaneie para verificar", escanea2: "as pontuações · ",
      qrAlt: "QR para verificar as pontuações", qrTxt: "Escaneie para verificar as pontuações (verificador em espanhol) · ",
      qrBox: "O QR verificável das pontuações (abre o verificador geral em espanhol) é incluído automaticamente ao gerar o PDF ou Word.",
      pagina: "Página ", de: " de ", muestra: "AMOSTRA", wm: "PRÉVIA",
      cropTitle: "Ajuste e recorte seu logo (arraste para centralizar)", orig: "Original", horiz: "Horizontal", cuad: "Quadrado",
      stripBg: "Remover fundo sólido (branco ou preto)", aplicarLogo: "Aplicar logo", cancelar: "Cancelar",
      tuLogo: "Seu logo (ao vivo)", logoSubPro: "Sai nítido no seu Word e PDF.", logoSubFree: "Envie e recorte para vê-lo na folha em tempo real.",
      cambiar: "Trocar", subirLogo: "Enviar logo", recortar: "Recortar", quitar: "Remover",
      vGratisTit: "Versão Grátis ativa", vGratisBody: "Baixe o PDF grátis com rodapé BIVEC. Quer seu logo e Word editável?",
      probarPro: "Testar com minha marca e Word", vProTit: "Assim ficará seu relatório",
      vProBody: "Você está vendo como fica com seu logo e sem marca BIVEC. Desbloqueie para baixar Word (.docx) e PDF limpo.",
      quienFirma: "Quem assina", quienFirmaSub: "Salvo apenas neste navegador para seus próximos relatórios.",
      prof: "Profissional", profPh: "Psic. Ana Silva", pais: "País", centro: "Clínica, escola ou empresa",
      incFirma: "Incluir espaço para assinatura", incQr: "Incluir QR verificável", incQrSub: "A BIVEC não recebe nomes nem pontuações.",
      asistTit: "Assistente local de redação", asistSub: "Sugere frases conforme as pontuações reais (100 % privado, 0 dados enviados).",
      rellenar1: "Preencher 1 campo vazio", rellenarN: function (n) { return "Preencher " + n + " campos vazios"; },
      sugerirTodo: "Sugerir rascunho completo", copiarIa: "Copiar resumo sem dados para IA", volverHoja: "Voltar à folha",
      mostrar: "Mostrar", ocultar: "Ocultar", frasesSum: "Frases inteligentes para adicionar",
      ribPro: "<strong>Prévia com sua marca:</strong> recorte seu logo e edite textos ao vivo. Ao desbloquear, a marca d'água some e você baixa Word (.docx) + PDF limpo.",
      ribFree: "<strong>PDF Grátis:</strong> inclui seus dados, assinatura e QR com rodapé BIVEC. Pronto para baixar em 1 clique.",
      verMiLogo: "Ver com meu logo e Word",
      falta1: "Falta 1 texto a preencher (opcional).", faltaN: function (n) { return "Faltam " + n + " textos a preencher (opcional)."; },
      autoBtn: "Completar rascunho inteligente", irSig: "Ir ao próximo",
      prep: "Preparando…", wordOk: "Relatório Word baixado.", pdfOk: "PDF baixado.", errGen: "Não foi possível gerar o arquivo.",
      errGraf: "Não foi possível preparar o gráfico.", errPdfLib: "Não foi possível carregar o gerador de PDF. Verifique sua conexão.",
      logoPuesto: "Logo aplicado ao relatório.", logoOkMsg: "Logo recortado e aplicado ao vivo.", logoGuardCta: "Logo aplicado e salvo na sua conta.", logoGuardNav: "Logo aplicado e salvo neste navegador.", logoGuardErr: "Logo aplicado, mas não foi salvo na sua lista: ", logoBig: "O logo pesa mais de 4 MB. Use um arquivo menor.",
      logoErr: "Não foi possível ler essa imagem. Tente PNG ou JPG.",
      draftOk: function (n) { return "Rascunho preenchido (" + n + " campos). Revise antes de assinar."; },
      draftFull: "Todos os textos já estão preenchidos.",
      iaOk: "Resumo anonimizado copiado (sem nome nem CPF). Cole na sua IA preferida.",
      iaErr: "Não foi possível copiar automaticamente.",
      verGratis: "Grátis", verLogo: "Com seu logo", verSinMarca: "Sem marca BIVEC", verPlanes: "Ver planos",
      iaPrompt1: "Atue como psicólogo avaliador rigoroso (sem emitir diagnósticos fechados).",
      iaPrompt2: "Instrumento: ", iaPrompt3: "Âmbito: ", iaPrompt4: "Resultados psicométricos anonimizados (sem dados pessoais):",
      iaPrompt5: "Redija em português do Brasil profissional, claro e breve: (1) síntese interpretativa de 4 linhas, (2) 2 conclusões prudentes e (3) 3 recomendações práticas para devolutiva.",
      ariaDlg: "Prévia do relatório", ariaModo: "Versão do relatório", dcLang: "pt-BR", wLang: "pt-BR"
    } : {
      xEsc: "Escala", xPun: "Puntaje", xMax: "Máximo", xRes: "Resultado", xHoja: "Resultado", xResp: "Respuestas", xComp: "Comprobar", xCod: "Código", xEnl: "Enlace", xTxt: "Abre el enlace y compara los puntajes con los de este archivo. BIVEC no recibe nombres ni puntajes.", xSin: "No se pudo crear el código. Descarga el archivo otra vez con conexión a internet.",
      datBtn: "Datos y logo", sinDat: "Sin nombre de profesional ni firma.", conDat: "Firma: ", ponDat: "Añadir datos", camDat: "Cambiar datos", persona: "Persona evaluada (opcional)", soyPro: "Soy profesional: poner mi nombre y firma", proAviso: "Escribe tu nombre para que salga la firma.", listoDat: "Actualizar PDF", misLogos: "Mis logos guardados", ponFirma: "Añadir mi firma",
      edTab: "Editar y Word", guardarB: "Guardar", ribDir: "Escribe, pon tu logo y guarda gratis. Pagas solo cuando quieras descargarlo en Word y PDF.", prepPdf: "Preparando tu PDF…", noVista: "No se pudo mostrar la vista previa, pero puedes descargar el PDF con el botón.", guard30: "Guardado en este navegador (30 días). Vuelve a esta página o a Mi cuenta para seguir editando.", noGuard: "No se pudo guardar en este navegador.", alejar: "Alejar", ampliar: "Ampliar",
      svTitPag: "Tu informe pagado sigue guardado aquí (30 días)", svTitBor: "Borrador guardado en este navegador (30 días)", svTitCta: "Informes guardados en este navegador (30 días)", svBadgePag: "Pagado · Word y PDF", svBadgeBor: "Borrador", svNota: "Por privacidad clínica (0-PII) se guarda solo en este dispositivo. Descarga el Word (.docx) si quieres editarlo en otro equipo.", svAbrir: "Seguir editando / Word y PDF", svAbrirBor: "Seguir editando", svQuitar: "Borrar", svBorrado: "Informe borrado de este navegador.",
      cerrar: "Cerrar", pdfGratis: "PDF gratis", tuMarcaWord: "Tu marca + Word", logoFirma: "Logo y firma",
      bajarPdf: "Descargar PDF", bajarPdfGratis: "Descargar PDF gratis", desbloquear: "Desbloquear Word + PDF",
      confidencial: "Confidencial", docConf: "Informe confidencial", completar: "Completar", completarDe: "Completar: ",
      completarNom: "[Completar: nombre del profesional]", completarBox: "[Completar]",
      firmaResp: "Firma responsable", nomProf: "Nombre del profesional", porCompletar: "por completar",
      fechaEmision: "Fecha de emisión: ", escanea1: "Escanea para comprobar", escanea2: "los puntajes · ",
      qrAlt: "QR para comprobar los puntajes", qrTxt: "Escanea para comprobar los puntajes · ",
      qrBox: "El QR verificable de puntajes se incluye automáticamente al generar el PDF o Word.",
      pagina: "Página ", de: " de ", muestra: "MUESTRA", wm: "VISTA PREVIA",
      cropTitle: "Ajusta y recorta tu logo (arrastra para centrar)", orig: "Original", horiz: "Horizontal", cuad: "Cuadrado",
      stripBg: "Quitar fondo sólido (blanco o negro)", aplicarLogo: "Aplicar logo", cancelar: "Cancelar",
      tuLogo: "Tu logo (en vivo)", logoSubPro: "Sale nítido en tu Word y PDF.", logoSubFree: "Súbelo y recórtalo para verlo puesto en la hoja al instante.",
      cambiar: "Cambiar", subirLogo: "Subir logo", recortar: "Recortar", quitar: "Quitar",
      vGratisTit: "Versión Gratis activa", vGratisBody: "Baja el PDF gratis con marca BIVEC. ¿Quieres tu logo y Word editable?",
      probarPro: "Probar con mi marca y Word", vProTit: "Así quedará tu informe",
      vProBody: "Estás viendo cómo queda con tu logo y sin marca BIVEC. Desbloquea para descargar Word (.docx) y PDF limpio.",
      quienFirma: "Quién firma", quienFirmaSub: "Se guarda solo en este navegador para tus próximos informes.",
      prof: "Profesional", profPh: "Psic. Ana López", pais: "País", centro: "Centro, colegio o empresa",
      incFirma: "Incluir espacio para la firma", incQr: "Incluir QR verificable", incQrSub: "BIVEC no recibe nombres ni puntajes.",
      asistTit: "Asistente local de redacción", asistSub: "Genera frases según los puntajes reales (100 % privado, 0 datos enviados).",
      rellenar1: "Rellenar 1 campo vacío", rellenarN: function (n) { return "Rellenar " + n + " campos vacíos"; },
      sugerirTodo: "Sugerir borrador completo", copiarIa: "Copiar resumen sin datos para IA", volverHoja: "Volver a la hoja",
      mostrar: "Mostrar", ocultar: "Quitar", frasesSum: "Frases inteligentes para añadir",
      ribPro: "<strong>Vista previa con tu marca:</strong> recorta tu logo y edita textos en vivo. Al desbloquear desaparece la marca de agua y bajas Word (.docx) + PDF limpio.",
      ribFree: "<strong>PDF Gratis:</strong> incluye tus datos, firma y QR con pie BIVEC. Listo para descargar en 1 clic.",
      verMiLogo: "Ver con mi logo y Word",
      falta1: "Falta 1 texto por completar (opcional).", faltaN: function (n) { return "Faltan " + n + " textos por completar (opcional)."; },
      autoBtn: "Completar borrador inteligente", irSig: "Ir al siguiente",
      prep: "Preparando…", wordOk: "Informe Word descargado.", pdfOk: "PDF descargado.", errGen: "No se pudo generar el archivo.",
      errGraf: "No se pudo preparar el gráfico.", errPdfLib: "No se pudo cargar el generador de PDF. Revisa tu conexión.",
      logoPuesto: "Logo puesto en tu informe.", logoOkMsg: "Logo recortado y aplicado en vivo.", logoGuardCta: "Logo puesto y guardado en tu cuenta.", logoGuardNav: "Logo puesto y guardado en este navegador.", logoGuardErr: "Logo puesto, pero no se guardó en tu lista: ", logoBig: "El logo pesa más de 4 MB. Usa uno más liviano.",
      logoErr: "No se pudo leer esa imagen. Prueba con PNG o JPG.",
      draftOk: function (n) { return "Borrador completado (" + n + " campos). Revísalo antes de firmar."; },
      draftFull: "Todos los textos ya están completos.",
      iaOk: "Resumen anonimizado copiado (sin nombre ni cédula). Pégalo en tu IA favorita.",
      iaErr: "No se pudo copiar automáticamente.",
      verGratis: "Gratis", verLogo: "Con tu logo", verSinMarca: "Sin marca BIVEC", verPlanes: "Ver planes",
      iaPrompt1: "Actúa como psicólogo evaluador riguroso (sin emitir diagnósticos cerrados).",
      iaPrompt2: "Instrumento: ", iaPrompt3: "Ámbito: ", iaPrompt4: "Resultados psicométricos anonimizados (sin datos personales):",
      iaPrompt5: "Redacta en español profesional, claro y breve: (1) síntesis interpretativa de 4 líneas, (2) 2 conclusiones prudentes y (3) 3 recomendaciones prácticas para devolución.",
      ariaDlg: "Vista previa del informe", ariaModo: "Versión del informe", dcLang: "es", wLang: "es-EC"
    };
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function xesc(s) { return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/g, "").replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (m) { return m.length === 2 ? m : ""; }).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function num(v, d) { return v == null || isNaN(v) ? "—" : Number(v).toFixed(d == null ? 1 : d).replace(".", XI ? XI.dec : ","); }
  function lee(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function romano(n) { return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"][n] || String(n); }
  function fechaLarga(pt) { return new Date().toLocaleDateString(XI ? XI.loc : pt ? "pt-BR" : "es-EC", { day: "numeric", month: "long", year: "numeric" }); }
  function logoOk(u) { return /^data:image\/(png|jpe?g|webp);base64,/i.test(u || "") ? u : ""; }
  function baja(blob, nombre, directo) { if (global.BivecDownload && global.BivecDownload.smartDownload) return global.BivecDownload.smartDownload(blob, nombre, directo ? { directo: true } : undefined); var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6000); }

  // ---------- gráficos: un solo dibujo para la pantalla, el Word y el PDF ----------
  var F = 'font-family="Arial, Helvetica, sans-serif"';
  function tx(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" ' + F + ' font-size="' + (o.z || 12) + '" fill="#' + (o.c || INK) + '"' + (o.b ? ' font-weight="700"' : "") + (o.a ? ' text-anchor="' + o.a + '"' : "") + ">" + xesc(s) + "</text>"; }
  function svg(w, h, dentro, alt) { return { w: w, h: h, alt: alt, s: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(alt) + '"><rect width="' + w + '" height="' + h + '" fill="#fff"/>' + dentro + "</svg>" }; }
  /** Hoja de perfil: ejes con polos, banda de referencia sombreada y puntos unidos. filas: [{n, izq, der, v, txt}] */
  function gPerfil(g) {
    var X = 196, W = 316, P = 46, H = g.filas.length * P, s = "", min = g.min, max = g.max, x = function (v) { return X + (Math.max(min, Math.min(max, v)) - min) / (max - min) * W; };
    if (g.banda) s += '<rect x="' + x(g.banda[0]) + '" y="24" width="' + (x(g.banda[1]) - x(g.banda[0])) + '" height="' + H + '" fill="#' + BANDA + '"/>';
    g.marcas.forEach(function (m) { s += '<line x1="' + x(m) + '" x2="' + x(m) + '" y1="24" y2="' + (24 + H) + '" stroke="#' + (m === g.centro ? "78849A" : "D7DEE6") + '" stroke-width="' + (m === g.centro ? 1.4 : 1) + '"/>' + tx(x(m), 16, m, { z: 11, c: MUTED, a: "middle" }); });
    g.filas.forEach(function (f, i) { if (i) s += '<line x1="' + X + '" x2="' + (X + W) + '" y1="' + (24 + i * P) + '" y2="' + (24 + i * P) + '" stroke="#EBEFF4"/>'; });
    s += '<rect x="' + X + '" y="24" width="' + W + '" height="' + H + '" fill="none" stroke="#' + LINE + '" stroke-width="1.2"/>';
    s += '<polyline fill="none" stroke="#' + NAVY + '" stroke-width="2.6" points="' + g.filas.map(function (f, i) { return x(f.v) + "," + (24 + i * P + P / 2); }).join(" ") + '"/>';
    g.filas.forEach(function (f, i) { var y = 24 + i * P + P / 2; s += '<circle cx="' + x(f.v) + '" cy="' + y + '" r="6" fill="#' + NAVY + '"/>' + tx(0, y - 2, f.n, { b: 1, z: 13 }) + tx(0, y + 13, f.izq, { z: 11, c: MUTED }) + tx(X + W + 12, y - 2, f.der, { z: 11, c: MUTED }) + tx(X + W + 12, y + 13, f.txt, { b: 1, z: 12, c: NAVY }); });
    return svg(690, 24 + H + 6, s, g.alt || "Perfil");
  }
  /** Barras con niveles y corte. filas: [{n, v, max, txt, sub, tramos:[[hasta,color]], corte}] ; v null = no se calcula */
  function gNiveles(g) {
    var P = 66, s = "";
    g.filas.forEach(function (f, i) {
      var y = i * P, x = function (v) { return Math.max(0, Math.min(f.max, v)) / f.max * 690; }, a = 0;
      s += tx(0, y + 15, f.n, { b: 1, z: 13 }) + tx(687, y + 15, f.txt, { b: 1, z: 13, a: "end", c: NAVY });
      f.tramos.forEach(function (t) { s += '<rect x="' + x(a) + '" y="' + (y + 24) + '" width="' + (x(t[0]) - x(a)) + '" height="13" fill="#' + (f.v == null ? "EEF1F5" : t[1]) + '"/>'; a = t[0]; });
      if (f.corte != null) s += '<line x1="' + x(f.corte) + '" x2="' + x(f.corte) + '" y1="' + (y + 20) + '" y2="' + (y + 41) + '" stroke="#' + INK + '" stroke-width="1.4" stroke-dasharray="3 2"/>';
      if (f.v != null) s += '<circle cx="' + Math.max(8, Math.min(682, x(f.v))) + '" cy="' + (y + 30.5) + '" r="8" fill="#' + NAVY + '" stroke="#fff" stroke-width="2"/>';
      s += tx(0, y + 53, f.sub || "", { z: 11, c: MUTED });
    });
    return svg(690, g.filas.length * P, s, g.alt || "Resultados por escala");
  }
  /** Hexágono de Holland y barras. filas ordenadas: [{c, n, v}] ; orden = RIASEC */
  function gHolland(g) {
    var O = ["R", "I", "A", "S", "E", "C"], m = {}, cx = 140, cy = 128, r = 82, s = ""; g.filas.forEach(function (f) { m[f.c] = f; });
    var pt = function (i, k) { var a = (-120 + i * 60) * Math.PI / 180; return [(cx + Math.cos(a) * r * k).toFixed(1), (cy + Math.sin(a) * r * k).toFixed(1)]; };
    [.25, .5, .75, 1].forEach(function (k) { s += '<polygon fill="none" stroke="#' + (k === 1 ? "A9B5C6" : LINE) + '" points="' + O.map(function (_, i) { return pt(i, k).join(","); }).join(" ") + '"/>'; });
    O.forEach(function (_, i) { var p = pt(i, 1); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#' + LINE + '"/>'; });
    s += '<polygon fill="#' + NAVY + '" fill-opacity=".16" stroke="#' + NAVY + '" stroke-width="2.4" points="' + O.map(function (c, i) { return pt(i, m[c].v / 20).join(","); }).join(" ") + '"/>';
    O.forEach(function (c, i) { var p = pt(i, m[c].v / 20), q = pt(i, 1.2); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.500" fill="#' + NAVY + '"/>' + tx(q[0], +q[1] + 4, c, { b: 1, z: 14, a: "middle", c: NAVY }); });
    g.filas.forEach(function (f, i) { var y = 14 + i * 40, W = 380; s += tx(310, y + 8, (i + 1) + ". " + f.n + " (" + f.c + ")", { b: i < 3, z: 13 }) + tx(687, y + 8, f.v + " / 20", { b: i < 3, z: 13, a: "end", c: NAVY }) + '<rect x="310" y="' + (y + 14) + '" width="' + W + '" height="9" fill="#EBEFF4"/><rect x="310" y="' + (y + 14) + '" width="' + (f.v / 20 * W) + '" height="9" fill="#' + (i < 3 ? NAVY : "9AA8BC") + '"/>'; });
    return svg(690, 258, s, g.alt || (XI ? (XI.lang === "fr" ? "Hexagone de Holland et scores des six domaines" : "Holland hexagon and scores across the six areas") : isPt() ? "Hexágono de Holland e pontuações das seis áreas" : "Hexágono de Holland y puntaje de las seis áreas"));
  }
  /** Barras por nivel: el color y el nombre del nivel los da la norma. filas: [{n, v, max, txt, color, corte}] */
  function gBarras(g) {
    var P = 38, s = "";
    g.filas.forEach(function (f, i) { var y = i * P, w = Math.max(6, Math.min(1, f.v / f.max) * 690), c = String(f.color || NAVY).replace("#", ""); s += tx(0, y + 13, f.n, { b: 1, z: 12.5 }) + tx(687, y + 13, f.txt, { b: 1, z: 12.5, a: "end", c: c }) + '<rect x="0" y="' + (y + 20) + '" width="690" height="9" fill="#EBEFF4"/><rect x="0" y="' + (y + 20) + '" width="' + w + '" height="9" fill="#' + c + '"/>' + (f.corte != null ? '<line x1="' + f.corte / f.max * 690 + '" x2="' + f.corte / f.max * 690 + '" y1="' + (y + 17) + '" y2="' + (y + 32) + '" stroke="#' + INK + '" stroke-width="1.6"/>' : ""); });
    return svg(690, g.filas.length * P, s, g.alt || "Resultados");
  }
  function gSvg(g) { return { w: g.w, h: g.h, alt: g.alt || "", s: g.s }; }
  var GRAF = { svg: gSvg, barras: gBarras, perfil: gPerfil, niveles: gNiveles, holland: gHolland };
  function png(d, escala) {
    return new Promise(function (ok, mal) {
      var i = new Image(); i.onload = function () { var c = document.createElement("canvas"); c.width = d.w * escala; c.height = d.h * escala; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL("image/png")); };
      i.onerror = function () { mal(new Error(L(isPt()).errGraf || L(isPt()).errGen)); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(d.s);
    });
  }

  // ---------- documento ya resuelto: lo que se ve es lo que se descarga ----------
  /** Junta el modelo con lo que la persona escribió. Los apartados ocultos salen; la numeración se recalcula. */
  function resuelve(m, E, vacios) {
    var n = 0, S = [], ui = L(isPt(m));
    m.secciones.forEach(function (s, i) {
      if (E.oculta["s" + i]) return;
      var B = [];
      s.b.forEach(function (b, j) {
        var k = i + "." + j;
        if (b.t !== "texto") return B.push(b);
        var v = (E.texto[k] != null ? E.texto[k] : b.x || "").trim();
        if (v) B.push({ t: "texto", x: v, lista: b.lista }); else if (vacios && b.pide) B.push({ t: "texto", x: "[" + ui.completarDe + b.pide + "]", falta: 1 });
      });
      if (B.length) S.push({ h: romano(++n) + ". " + s.h, b: B, junto: s.junto, anexo: s.anexo });
    });
    return S;
  }
  function faltan(m, E) { var L0 = []; m.secciones.forEach(function (s, i) { if (!E.oculta["s" + i]) s.b.forEach(function (b, j) { var k = i + "." + j; if (b.t === "texto" && b.pide && !(E.texto[k] != null ? E.texto[k] : b.x || "").trim()) L0.push(k); }); }); return L0; }
  function ficha(m, E) { return m.ficha.map(function (f, i) { var v = E.ficha[i] != null ? E.ficha[i] : f[1]; return [f[0], v]; }); }
  /** Con marca = plan gratuito. Sin marca = logo y nombre de quien firma. */
  function pie(m, pro, E) { return pro ? ((!E.mudo && (E.centro || E.prof)) || L(isPt(m)).docConf) : m.pie; }
  function cabeza(m, pro, E) { return (pro && logoOk(E.logo) ? m.corto : (!E.mudo && E.centro) || (pro ? m.corto : m.cabeza)).toUpperCase(); }

  // ---------- Word (.docx) ----------
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function zip(L0) {
    var P = [], C = [], pos = 0, u = new TextEncoder(), d = new Date(), h = (d.getHours() << 11) | (d.getMinutes() << 5), f = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    L0.forEach(function (x) {
      var n = u.encode(x[0]), b = typeof x[1] === "string" ? u.encode(x[1]) : x[1], c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
      var com = [20, 0, 0, 8, 0, 0, h & 255, h >> 8, f & 255, f >> 8]; [c, b.length, b.length].forEach(function (v) { com.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255); }); com.push(n.length & 255, n.length >> 8, 0, 0);
      P.push(new Uint8Array([80, 75, 3, 4].concat(com)), n, b);
      C.push(new Uint8Array([80, 75, 1, 2, 20, 0].concat(com, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, pos & 255, (pos >>> 8) & 255, (pos >>> 16) & 255, (pos >>> 24) & 255])), n); pos += 30 + n.length + b.length;
    });
    var t = C.reduce(function (a, x) { return a + x.length; }, 0), N = L0.length, q = function (v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; };
    return new Blob(P.concat(C, [new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, N & 255, N >> 8, N & 255, N >> 8].concat(q(t), q(pos), [0, 0]))]), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  var ANCHO = 9638; // 17 cm
  function run(t, o) {
    o = o || {}; var p = (o.b ? "<w:b/>" : "") + (o.i ? "<w:i/>" : "") + (o.c ? '<w:color w:val="' + o.c + '"/>' : "") + (o.z ? '<w:sz w:val="' + o.z * 2 + '"/><w:szCs w:val="' + o.z * 2 + '"/>' : "") + (o.falta ? '<w:shd w:val="clear" w:color="auto" w:fill="' + AVISO + '"/>' : "");
    return String(t == null ? "" : t).split("\n").map(function (l, i) { return "<w:r>" + (p ? "<w:rPr>" + p + "</w:rPr>" : "") + (i ? "<w:br/>" : "") + '<w:t xml:space="preserve">' + xesc(l) + "</w:t></w:r>"; }).join("");
  }
  function par(r, o) { o = o || {}; return "<w:p><w:pPr>" + (o.s ? '<w:pStyle w:val="' + o.s + '"/>' : "") + (o.sigue ? "<w:keepNext/>" : "") + (o.lista ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : "") + (o.borde || "") + (o.tabs || "") + '<w:spacing w:before="' + (o.antes || 0) + '" w:after="' + (o.tras == null ? 100 : o.tras) + '"/>' + (o.al ? '<w:jc w:val="' + o.al + '"/>' : "") + "</w:pPr>" + r + "</w:p>"; }
  function tablaW(cab, filas, an, o) {
    o = o || {}; var T = an.reduce(function (a, b) { return a + b; }, 0), W = an.map(function (a) { return Math.round(a / T * ANCHO); }), bd = function (l) { return "<w:" + l + ' w:val="single" w:sz="4" w:space="0" w:color="' + LINE + '"/>'; };
    var celda = function (c, i, f, fi) { var tn = fi != null && o.tono && o.tono[fi] && o.tono[fi][i]; if (tn) f = { f: tn, b: f.b, c: f.c, s: f.s }; return '<w:tc><w:tcPr><w:tcW w:w="' + W[i] + '" w:type="dxa"/>' + (f.f ? '<w:shd w:val="clear" w:color="auto" w:fill="' + f.f + '"/>' : "") + '<w:vAlign w:val="center"/></w:tcPr>' + par(run(c, { b: f.b || (o.neg && o.neg.indexOf(i) >= 0), c: f.c || INK, z: o.z || 9 }), { tras: 0, sigue: f.s }) + "</w:tc>"; };
    var fila = function (f, x) { return "<w:tr><w:trPr><w:cantSplit/>" + (x.h ? "<w:tblHeader/>" : "") + "</w:trPr>" + f.map(function (c, i) { return celda(c, i, x, x.i); }).join("") + "</w:tr>"; };
    return '<w:tbl><w:tblPr><w:tblW w:w="' + ANCHO + '" w:type="dxa"/><w:tblBorders>' + ["top", "left", "bottom", "right", "insideH", "insideV"].map(bd).join("") + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + W.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>" + (cab ? fila(cab, { h: 1, f: NAVY, c: "FFFFFF", b: 1, s: 1 }) : "") + filas.map(function (f, i) { return fila(f, { i: i, f: o.marca && o.marca[i] ? "EEF3F8" : i % 2 ? SOFT : "", s: i < filas.length - 1 && filas.length < 6 }); }).join("") + "</w:tbl>" + par("", { tras: 60 });
  }
  function dibujo(rid, w, h, id, alt) { var E = 360000, cx = Math.round(w * E), cy = Math.round(h * E); return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Imagen ' + id + '" descr="' + xesc(alt) + '"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + id + '" name="Imagen ' + id + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'; }
  function bytes(u) { var b = atob(u.split(",")[1]), r = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) r[i] = b.charCodeAt(i); return r; }
  /** El logo siempre pasa a PNG (Word no abre WebP) y se ajusta a la cabecera. */
  function logoPng(u) { return new Promise(function (ok) { if (!logoOk(u)) return ok(null); var i = new Image(); i.onload = function () { var k = Math.min(1, 700 / i.width), c = document.createElement("canvas"); c.width = Math.max(1, i.width * k); c.height = Math.max(1, i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); var h = 1.15, w = h * c.width / c.height; if (w > 4.6) { w = 4.6; h = w * c.height / c.width; } ok({ u: c.toDataURL("image/png"), w: w, h: h }); }; i.onerror = function () { ok(null); }; i.src = u; }); }

  async function word(m, E, pro) {
    var pt = isPt(m), ui = L(pt);
    var SL = E.sinSello ? null : await sello(m, E);
    var S = resuelve(m, E, true), img = [], id = 10, X = "", ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    var LG = pro ? await logoPng(E.logo) : null, D = ficha(m, E);
    X += par(run(m.titulo, {}), { s: "Title", tras: 40 }) + par(run(m.sub, { c: MUTED, z: 10 }), { tras: 160 });
    var Fi = []; for (var i = 0; i < D.length; i += 2) Fi.push([D[i][0], D[i][1] || "", (D[i + 1] || [""])[0], (D[i + 1] || ["", ""])[1] || ""]);
    X += tablaW(null, Fi, [21, 30, 21, 28], { neg: [0, 2], z: 9.5 });
    var firmado = 0;
    function firmaW() { firmado = 1;
    if (E.firma) {
      X += par("", { antes: 420, tras: 0, sigue: 1 }) + par(run("_______________________________________", { c: MUTED }), { al: "center", tras: 20, sigue: 1 }) + par(run(E.prof || ui.completarNom, { b: 1, z: 10.5, falta: !E.prof }), { al: "center", tras: 0, sigue: 1 })
        + par(run(regLbl(E.pais, pt) + ": ", { c: MUTED, z: 9.5 }) + run(E.registro || ui.completarBox, { c: MUTED, z: 9.5, falta: !E.registro }), { al: "center", tras: 0, sigue: 1 }) + (E.centro ? par(run(E.centro, { c: MUTED, z: 9.5 }), { al: "center", tras: 0, sigue: 1 }) : "") + par(run(ui.fechaEmision + E.emision, { c: MUTED, z: 9.5 }), { al: "center", tras: 0 });
    }
    if (SL) { id++; img.push(["qr" + id + ".png", bytes(SL.png), "rImg" + id]); X += par(dibujo("rImg" + id, 3, 3, id, ui.qrAlt), { al: "center", antes: 160, tras: 0, sigue: 1 }) + par(run(ui.qrTxt + SL.codigo, { c: MUTED, z: 8 }), { al: "center", tras: 0 }); }
    }
    for (var a = 0; a < S.length; a++) {
      if (S[a].anexo && !firmado) { firmaW(); X += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; }
      X += par(run(S[a].h), { s: "Heading1", antes: 160, tras: 80, sigue: 1 });
      for (var j = 0; j < S[a].b.length; j++) {
        var b = S[a].b[j], pega = E.firma && !firmado && (!S[a + 1] || S[a + 1].anexo);
        if (b.t === "texto") b.x.split(/\n+/).forEach(function (l) { X += par(run(l.replace(/^[•\-]\s*/, ""), { falta: b.falta, z: 10.5 }), { lista: b.lista && !b.falta, al: b.lista || b.falta ? "" : "both", tras: b.lista ? 60 : 110 }); });
        else if (b.t === "fijo") X += par((b.n ? run(b.n + " ", { b: 1, z: 10.5 }) : "") + run(b.x, { z: 10.5 }), { al: "both", sigue: pega });
        else if (b.t === "nota") X += par(run(b.x, { c: MUTED, z: 8.5 }), { tras: 120, sigue: pega });
        else if (b.t === "tabla") X += tablaW(b.cab, b.filas, b.an, b);
        else if (b.t === "salto") X += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
        else { var d = GRAF[b.t](b), u = await png(d, 3); id++; img.push(["graf" + id + ".png", bytes(u), "rImg" + id]); X += par(dibujo("rImg" + id, 17, 17 * d.h / d.w, id, d.alt), { tras: 80 }); }
      }
    }
    if (!firmado) firmaW();
    var bajo = '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="5" w:color="' + LINE + '"/></w:pBdr>', alto = '<w:pBdr><w:top w:val="single" w:sz="6" w:space="5" w:color="' + LINE + '"/></w:pBdr>', tab = '<w:tabs><w:tab w:val="right" w:pos="' + ANCHO + '"/></w:tabs>', T = "<w:r><w:tab/></w:r>", g = { c: MUTED, z: 8 };
    var campo = function (f) { return '<w:r><w:rPr><w:color w:val="' + MUTED + '"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="' + MUTED + '"/><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> ' + f + ' </w:instrText></w:r><w:r><w:rPr><w:color w:val="' + MUTED + '"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r>' + run("1", g) + '<w:r><w:fldChar w:fldCharType="end"/></w:r>'; };
    var head = '<w:hdr ' + ns + ">" + par((LG ? dibujo("rLogo", LG.w, LG.h, 2, "Logotipo") + run("   ", g) : "") + run(cabeza(m, pro, E), g) + T + run(ui.pagina, g) + campo("PAGE") + run(ui.de, g) + campo("NUMPAGES"), { borde: bajo, tabs: tab, tras: 200 }) + "</w:hdr>";
    var foot = '<w:ftr ' + ns + ">" + par(run(pie(m, pro, E), g) + T + run(ui.confidencial, g), { borde: alto, tabs: tab, tras: 0 }) + "</w:ftr>";
    var R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", rel = function (l) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + l.map(function (x) { return '<Relationship Id="' + x[0] + '" Type="' + x[1] + '" Target="' + x[2] + '"/>'; }).join("") + "</Relationships>"; };
    var XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', est = function (id, n, p, r) { return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + n + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>' + p + "</w:pPr><w:rPr>" + r + "</w:rPr></w:style>"; };
    var Z = [
      ["[Content_Types].xml", XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' + [["document", "document.main"], ["styles", "styles"], ["numbering", "numbering"], ["header1", "header"], ["footer1", "footer"]].map(function (x) { return '<Override PartName="/word/' + x[0] + '.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.' + x[1] + '+xml"/>'; }).join("") + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ["_rels/.rels", rel([["r1", R + "/officeDocument", "word/document.xml"], ["r2", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"]])],
      ["docProps/core.xml", XML + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + xesc(m.titulo) + "</dc:title><dc:creator>" + xesc(E.prof || E.centro || (pro ? "" : "BIVEC Open Lab")) + "</dc:creator><dc:language>" + ui.dcLang + "</dc:language></cp:coreProperties>"],
      ["word/document.xml", XML + "<w:document " + ns + "><w:body>" + X + '<w:sectPr><w:headerReference w:type="default" r:id="rH"/><w:footerReference w:type="default" r:id="rF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1500" w:right="1134" w:bottom="1200" w:left="1134" w:header="600" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>'],
      ["word/_rels/document.xml.rels", rel([["rS", R + "/styles", "styles.xml"], ["rN", R + "/numbering", "numbering.xml"], ["rH", R + "/header", "header1.xml"], ["rF", R + "/footer", "footer1.xml"]].concat(img.map(function (x) { return [x[2], R + "/image", "media/" + x[0]]; })))],
      ["word/styles.xml", XML + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:color w:val="' + INK + '"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="' + ui.wLang + '"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + est("Title", "Title", "", '<w:b/><w:color w:val="' + NAVY + '"/><w:sz w:val="32"/><w:szCs w:val="32"/>') + est("Heading1", "heading 1", '<w:keepNext/><w:outlineLvl w:val="0"/>', '<w:b/><w:color w:val="' + NAVY + '"/><w:sz w:val="23"/><w:szCs w:val="23"/>') + "</w:styles>"],
      ["word/numbering.xml", XML + '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="400" w:hanging="260"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>'],
      ["word/header1.xml", XML + head], ["word/footer1.xml", XML + foot]
    ];
    if (LG) { Z.push(["word/_rels/header1.xml.rels", rel([["rLogo", R + "/image", "media/logo.png"]])], ["word/media/logo.png", bytes(LG.u)]); }
    img.forEach(function (x) { Z.push(["word/media/" + x[0], x[1]]); });
    return zip(Z);
  }

  // ---------- PDF ----------
  var CDN = "https://cdn.jsdelivr.net/npm/", SRI = [["jspdf@4.2.1/dist/jspdf.umd.min.js", "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"], ["jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js", "sha384-voAWf+DQNBx+Eya8tGEw2DHSo8aPM0bTyJhi+ZbLLfV6HzrvPV/UqIvc3+ULj7bS"]];
  function carga(i) { return new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = CDN + SRI[i][0]; s.integrity = SRI[i][1]; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = function () { s.remove(); mal(new Error(L(isPt()).errPdfLib || L(isPt()).errGen)); }; document.head.appendChild(s); }); }
  async function libs() { if (!(global.jspdf && global.jspdf.jsPDF)) await carga(0); if (!global.jspdf.jsPDF.API.autoTable) await carga(1); }
  function lat(s) { return String(s == null ? "" : s).replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/≠/g, "!=").replace(/≈/g, "~").replace(/Δ/g, "Delta").replace(/[→›]/g, "->").replace(/←/g, "<-").replace(/−/g, "-").replace(/α/g, XI ? "alpha" : "alfa").replace(/×/g, "x").replace(/[\u25CF\u25CB\u25D0\u25A0\u25AA]/g, "-").replace(/✓/g, "OK").replace(/\u26A0\uFE0F?/g, "!").replace(/[\u00A0\u202F]/g, " ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'"); }
  var rgb = function (h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  /** Marca de agua de la página activa. */
  function marcaAgua(doc, txt) { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: .16 })); doc.setFont("helvetica", "bold"); doc.setFontSize(74); doc.setTextColor(70, 80, 95); doc.text(txt || "MUESTRA", 62, 200, { angle: 45 }); doc.text(txt || "MUESTRA", 62, 110, { angle: 45 }); doc.restoreGraphicsState(); }
  async function pdfDoc(m, E, pro, dentro, muestra) {
    await libs(); var pt = isPt(m), ui = L(pt), SL = dentro || E.sinSello ? null : await sello(m, E);
    var doc = dentro || new global.jspdf.jsPDF({ unit: "mm", format: "a4" }), S = resuelve(m, E, false), D = ficha(m, E).filter(function (f) { return f[1]; }), LG = pro ? await logoPng(E.logo) : null, y = 19, FIN = 276;
    var col = function (h) { var c = rgb(h); doc.setTextColor(c[0], c[1], c[2]); }, fu = function (b, z, h) { doc.setFont("helvetica", b ? "bold" : "normal"); doc.setFontSize(z); col(h || INK); }, cabe = function (h) { if (y + h > FIN) { doc.addPage(); y = 20; } };
    // El logo va grande y con aire en la primera página; en las demás, pequeño en la cabecera.
    if (LG && !dentro) { var kl = Math.min(56 / LG.w, 17 / LG.h), lw = LG.w * kl, lh = LG.h * kl; doc.addImage(LG.u, "PNG", 14, 17, lw, lh, undefined, "FAST"); y = 17 + lh + 9; }
    fu(1, 13, NAVY); doc.splitTextToSize(lat(m.titulo.toUpperCase()), 182).forEach(function (l) { doc.text(l, 14, y); y += 5.4; }); fu(0, 8.8, MUTED); doc.splitTextToSize(lat(m.sub), 182).slice(0, 2).forEach(function (l) { doc.text(l, 14, y); y += 4; });
    var nf = Math.ceil(D.length / 2), h = nf * 6.3 + 5; doc.setFillColor.apply(doc, rgb(SOFT)); doc.setDrawColor.apply(doc, rgb(LINE)); doc.setLineWidth(.35); doc.roundedRect(14, y, 182, h, 1.5, 1.5, "FD");
    D.forEach(function (f, i) { var x = i % 2 ? 108 : 18, yy = y + 6 + Math.floor(i / 2) * 6.3; fu(1, 8.3); var t = lat(f[0]) + ":"; doc.text(t, x, yy); var w = doc.getTextWidth(t) + 2; fu(0, 8.3); doc.text(doc.splitTextToSize(lat(f[1]), Math.max(20, 84 - w))[0] || "", x + w, yy); }); y += h + 8;
    var firmado = 0;
    function firmaP() { firmado = 1;
    if (E.firma) { if (y + (SL ? 42 : 32) > FIN) { doc.addPage(); y = 20; } y = Math.max(y + 16, y); doc.setDrawColor.apply(doc, rgb(MUTED)); doc.line(SL ? 51 : 68, y, SL ? 125 : 142, y); var F1 = [[E.prof || ui.firmaResp, 1, 8.8, INK]]; if (E.registro) F1.push([regLbl(E.pais, pt) + ": " + E.registro, 0, 7.8, MUTED]); if (E.centro) F1.push([E.centro, 0, 7.8, MUTED]); F1.push([ui.fechaEmision + E.emision, 0, 7.8, MUTED]); F1.forEach(function (f, i) { fu(f[1], f[2], f[3]); doc.text(lat(f[0]), SL ? 88 : 105, y + 5 + i * 4.2, { align: "center" }); }); }
    if (SL) { if (!E.firma) { if (y + 34 > FIN) { doc.addPage(); y = 20; } y += 14; } doc.addImage(SL.png, "PNG", 158, y - 13, 30, 30, undefined, "FAST"); fu(0, 6.8, MUTED); doc.text(ui.escanea1, 173, y + 20, { align: "center" }); doc.text(ui.escanea2 + SL.codigo, 173, y + 23, { align: "center" }); y += 25; }
    }
    for (var a = 0; a < S.length; a++) {
      var s = S[a]; if (s.anexo && !firmado) { firmaP(); doc.addPage(); y = 20; } cabe(s.junto || (E.firma && !firmado && (!S[a + 1] || S[a + 1].anexo) ? 74 : 26)); fu(1, 9.8, NAVY); doc.text(lat(s.h.toUpperCase()), 14, y); y += 5;
      for (var j = 0; j < s.b.length; j++) {
        var b = s.b[j];
        if (b.t === "texto" || b.t === "fijo") {
          (b.t === "fijo" ? [(b.n ? b.n + " " : "") + b.x] : b.x.split(/\n+/)).forEach(function (l) { l = lat(l.replace(/^[•\-]\s*/, "")); fu(0, 9); var x = b.lista ? 19 : 14, T = doc.splitTextToSize(l, (b.n ? 188 : 193) - x); T.forEach(function (r, i) { cabe(5); fu(0, 9); if (b.lista && !i) doc.text("•", 15, y); if (b.n && !i) { var nn = lat(b.n) + " "; if (r.indexOf(nn.trim()) === 0) { fu(1, 9); doc.text(nn, x, y); var wn = doc.getTextWidth(nn); fu(0, 9); doc.text(r.slice(nn.length), x + wn, y); return void (y += 4.4); } } doc.text(r, x, y); y += 4.4; }); y += 1.2; }); y += 1;
        } else if (b.t === "nota") { fu(0, 7.4, MUTED); doc.splitTextToSize(lat(b.x), 182).forEach(function (r) { cabe(4); fu(0, 7.4, MUTED); doc.text(r, 14, y); y += 3.4; }); y += 2.4; }
        else if (b.t === "tabla") {
          var T = b.an.reduce(function (p, q) { return p + q; }, 0), cs = {}; b.an.forEach(function (w, i) { cs[i] = { cellWidth: w / T * 182 }; if (b.neg && b.neg.indexOf(i) >= 0) cs[i].fontStyle = "bold"; });
          (function (b) { doc.autoTable({ startY: y, margin: { left: 14, right: 14, top: 20, bottom: 20 }, theme: "grid", rowPageBreak: "avoid", pageBreak: b.filas.length < 9 && !b.z ? "avoid" : "auto", styles: { font: "helvetica", fontSize: 8, cellPadding: 2, textColor: rgb(INK), lineColor: rgb(LINE), lineWidth: .25 }, headStyles: { fillColor: rgb(NAVY), textColor: [255, 255, 255], fontStyle: "bold" }, alternateRowStyles: { fillColor: rgb(SOFT) }, columnStyles: cs, head: b.cab ? [b.cab.map(lat)] : undefined, body: b.filas.map(function (f) { return f.map(lat); }), didParseCell: function (d) { if (d.section !== "body") return; if (b.marca && b.marca[d.row.index]) d.cell.styles.fillColor = [238, 243, 248]; var tn = b.tono && b.tono[d.row.index] && b.tono[d.row.index][d.column.index]; if (tn) d.cell.styles.fillColor = rgb(tn); } }); })(b);
          y = doc.lastAutoTable.finalY + 6;
        } else if (b.t === "salto") { doc.addPage(); y = 20; }
        else { var g = GRAF[b.t](b), al = 182 * g.h / g.w; cabe(al + 2); doc.addImage(await png(g, 3.2), "PNG", 14, y, 182, al, undefined, "FAST"); y += al + 5; }
      }
      y += 2;
    }
    if (!firmado) firmaP();
    if (dentro) return doc;
    var N = doc.internal.getNumberOfPages();
    for (var p = 1; p <= N; p++) { doc.setPage(p); var x0 = 14; if (LG && p > 1) { var k = Math.min(1, 24 / (LG.w * 10), 6.5 / (LG.h * 10)), w = LG.w * 10 * k, hh = LG.h * 10 * k; doc.addImage(LG.u, "PNG", 14, 4.2 + (6.5 - hh) / 2, w, hh, undefined, "FAST"); x0 = 17 + w; } fu(0, 7.5, MUTED); doc.text(doc.splitTextToSize(lat(cabeza(m, pro, E)), Math.max(40, 162 - x0))[0] || "", x0, 9.6); doc.text(ui.pagina + p + ui.de + N, 196, 9.6, { align: "right" }); doc.setDrawColor.apply(doc, rgb(LINE)); doc.setLineWidth(.3); doc.line(14, 12, 196, 12); doc.line(14, 283, 196, 283); fu(0, 7.2, MUTED); doc.text(doc.splitTextToSize(lat(pie(m, pro, E)), 145)[0], 14, 287.5); doc.text(ui.confidencial, 196, 287.5, { align: "right" });
      if (muestra) marcaAgua(doc, ui.muestra); }
    return doc;
  }

  // ---------- estado inicial ----------
  /** Cada resultado guarda su propio borrador: lo escrito sobre una persona nunca aparece en el informe de otra. */
  function huella(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }
  function estado(m) {
    var pt = isPt(m), p = lee(K_PROF), rd = lee("bivec:report_defaults"), logo = ""; try { logo = rd.logo || localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch (e) {}
    var auto = /^(autoadministrado|an[oóô]nimo|bivec open lab)?$/i;
    var defPais = XI ? XI.pais : pt ? "BR" : "EC";
    var E = { texto: {}, ficha: {}, oculta: {}, firma: m.firma !== false, qr: p.qr !== 0, sal: "", prof: !auto.test(m.evaluador || "") ? m.evaluador : (p.prof || rd.evaluator || ""), registro: p.registro || "", pais: (pt && !p.pais) ? "BR" : (p.pais || m.pais || defPais), centro: !auto.test(m.centro || "") ? m.centro : (p.centro || rd.clinic || ""), logo: logoOk(m.logo) || logoOk(logo), emision: m.emision || fechaLarga(pt) };
    if (!paisesDe(pt)[E.pais]) E.pais = defPais;
    return E;
  }
  /** La firma sale solo si quien la pone lo pidió, o si abre el informe desde su panel de evaluador.
      Tener la sesión iniciada no basta: quien hace el test para sí mismo no se firma como profesional. */
  function decideFirma(m, E) {
    if (m.firma === false) return E;
    var f = lee(K_PROF).firma, panel = false; try { panel = /[?&]panel=/i.test(global.location.search); } catch (e) {}
    E.firma = f === 1 || (panel && f !== 0); E.mudo = !E.firma; return E;
  }

  // ---------- frases listas e inteligentes por puntaje: 100 % local, 0 bytes subidos ----------
  var FRASES = [
    [/actitud|presentación/, ["La persona comprendió las instrucciones y respondió sin ayuda.", "Mostró una actitud colaboradora durante la aplicación.", "La aplicación se hizo en un lugar tranquilo y sin interrupciones.", "Necesitó que se le aclararan algunas preguntas.", "Se mostró orientada en persona, tiempo y lugar.", "Hubo interrupciones durante la aplicación, lo que se tuvo en cuenta al interpretar."]],
    [/otras (técnicas|fuentes)/, ["Se complementó con una entrevista individual.", "Se observó a la persona durante la aplicación.", "Se revisaron los antecedentes disponibles.", "No se usaron otras técnicas: este informe se basa solo en el cuestionario."]],
    [/grupo.*decidir/, ["Se evaluó al grupo para orientar actividades de apoyo.", "Los resultados se usarán de forma agregada, sin identificar a nadie."]],
    [/se concluye del grupo/, ["Los resultados describen al grupo y no a cada persona por separado.", "Conviene conversar los resultados con el grupo antes de decidir acciones."]],
    [/exige el puesto/, ["El puesto exige trato frecuente con personas.", "El puesto exige orden y cumplimiento de plazos.", "El puesto exige trabajar bajo presión y resolver imprevistos.", "Este perfil se contrastará con la entrevista y la experiencia laboral."]],
    [/momento en que está/, ["Está por terminar el colegio y debe elegir qué estudiar.", "Ya estudia una carrera y duda si continuar.", "Trabaja y quiere cambiar de área.", "Busca confirmar una elección que ya tiene pensada."]],
    [/fortalezas, dudas/, ["Reconoce sus fortalezas y puede dar ejemplos de ellas.", "Cuenta con el apoyo de su familia para estudiar.", "Necesita opciones públicas o con beca.", "Su familia prefiere otra opción, y conviene conversarlo."]],
    [/pide la evaluación|motivo de consulta|la solicita|solicita la evaluación|proceso, puesto|motiva/, ["La persona solicita la evaluación por iniciativa propia.", "La evaluación se realiza a pedido del centro educativo.", "La evaluación se realiza a pedido de la empresa.", "Se busca contar con un punto de partida antes del acompañamiento."]],
    [/integración|relación entre los puntajes|contexto/, ["Los puntajes coinciden con lo que la persona contó en la entrevista.", "Hay diferencias entre los puntajes y la entrevista que conviene explorar.", "Los resultados se leen junto con la historia y la situación actual de la persona."]],
    [/conclu|respuesta a la pregunta/, ["Los resultados describen el momento actual y no son un diagnóstico por sí solos.", "Se recomienda ampliar la evaluación antes de tomar una decisión.", "Los resultados aportan información útil para la pregunta que motivó la evaluación."]],
    [/pasos|plan|medidas|actividades|conviene hacer|seguimiento/, ["Se entregan y explican los resultados a la persona.", "Se acuerda una cita de seguimiento en 30 días.", "Se deriva a un profesional de salud mental para una valoración completa.", "Se repetirá la evaluación en 3 meses para comparar."]]
  ];
  var FRASES_PT = [
    [/atitude|apresenta|compreens/, ["A pessoa compreendeu as instruções e respondeu sem auxílio.", "Apresentou atitude colaborativa durante a aplicação.", "A aplicação ocorreu em ambiente tranquilo e sem interrupções."]],
    [/outras (t[eé]cnicas|fontes)/, ["Complementado com entrevista clínica individual.", "Observação comportamental realizada durante a aplicação.", "Não foram utilizadas outras técnicas além deste instrumento."]],
    [/motivo|solicita|demanda|objetivo|momento atual|decis[aã]o|carreira|estudo/, ["Avaliação solicitada por iniciativa própria para autoconhecimento e acompanhamento.", "Aplicação realizada como linha de base antes do plano de acompanhamento."]],
    [/conclu|s[ií]ntese/, ["Os resultados refletem o momento atual e não constituem diagnóstico isolado.", "Recomenda-se ampliar a investigação clínica antes de decisões formais."]],
    [/integra|contexto|an[aá]lise/, ["As pontuações convergem com o relato colhido em entrevista.", "Os resultados devem ser interpretados em conjunto com a história de vida atual."]],
    [/passos|plano|recomenda|encaminha|acompanha/, ["Realizar sessão de devolutiva explicando os resultados com clareza.", "Agendar retorno de acompanhamento em 30 dias.", "Repetir o rastreio em 4 a 8 semanas para acompanhar a evolução."]]
  ];
  function claveSug(p) {
    p = String(p || "").toLowerCase();
    if (XI) return /conclu|summary|synth/.test(p) ? "conclu" : /reason|asked|visit|situation|decision|motif|demande|décision/.test(p) ? "motivo" : /analysis|analyse/.test(p) ? "conclu" : /steps|plan|follow|étapes|suivi/.test(p) ? "rec" : "";
    if (/se evaluó al grupo/.test(p)) return "objetivo"; if (/eligió a los participantes/.test(p)) return "muestra"; if (/seguimiento acordados/.test(p)) return "rec";
    if (/pide la evaluación|motivo|la solicita|solicita la evaluación|proceso, puesto|momento en que está|momento atual|decis[aã]o|carreira|demanda|objetivo/.test(p)) return "motivo";
    if (/conclu|respuesta a la pregunta|s[ií]ntese/.test(p)) return "conclu";
    if (/actitud|presentación|contexto|otras (técnicas|fuentes)|exige el puesto|fortalezas|atitude|outras (t[eé]cnicas|fontes)|observa/.test(p)) return "obs";
    if (/integración|relación entre|análisis|integra|an[aá]lise/.test(p)) return "analisis";
    if (/pasos|plan|medidas|actividades|conviene hacer|seguimiento|passos|plano|recomenda|encaminha|acompanha/.test(p)) return "rec";
    return "";
  }
  function frasesDe(p, m) {
    var out = [], seen = {}, pt = isPt(m);
    var add = function (arr) { (arr || []).forEach(function (x) { if (x && !seen[x]) { seen[x] = 1; out.push(x); } }); };
    if (m && m.sug) { var k = claveSug(p); if (k && m.sug[k]) add(m.sug[k]); }
    var bank = XI ? XI.frases : pt ? FRASES_PT : FRASES;
    for (var i = 0; i < bank.length; i++) if (bank[i][0].test(p || "")) { add(bank[i][1]); break; }
    return out.length ? out : null;
  }
  /** Quita fondo sólido (blanco o negro) desde el perímetro real de la imagen opaca y recorta transparencia sobrante. */
  function limpiarFondoCanvas(c, quitarFondo) {
    var ctx = c.getContext("2d"), w = c.width, h = c.height;
    if (!w || !h) return c;
    var im = ctx.getImageData(0, 0, w, h), d = im.data;
    // 1. Encontrar el rectángulo opaco real del logo dentro del lienzo
    var bx0 = w, by0 = h, bx1 = -1, by1 = -1;
    for (var ry = 0; ry < h; ry++) {
      for (var rx = 0; rx < w; rx++) {
        if (d[(ry * w + rx) * 4 + 3] > 24) {
          if (rx < bx0) bx0 = rx; if (rx > bx1) bx1 = rx;
          if (ry < by0) by0 = ry; if (ry > by1) by1 = ry;
        }
      }
    }
    if (bx1 <= bx0 || by1 <= by0) return c;
    if (quitarFondo) {
      var xL = Math.min(bx1, bx0 + 1), xR = Math.max(bx0, bx1 - 1), yT = Math.min(by1, by0 + 1), yB = Math.max(by0, by1 - 1);
      var pts = [[xL, yT], [xR, yT], [xL, yB], [xR, yB]];
      var cr = 0, cg = 0, cb = 0, n = 0;
      pts.forEach(function (p) { var idx = (p[1] * w + p[0]) * 4; if (d[idx + 3] > 180) { cr += d[idx]; cg += d[idx + 1]; cb += d[idx + 2]; n++; } });
      if (n >= 3) {
        cr /= n; cg /= n; cb /= n;
        var uniform = pts.every(function (p) { var idx = (p[1] * w + p[0]) * 4; if (d[idx + 3] <= 180) return true; return Math.hypot(d[idx] - cr, d[idx + 1] - cg, d[idx + 2] - cb) < 46; });
        if (uniform) {
          var vis = new Uint8Array(w * h), q = new Int32Array(w * h), qh = 0, qt = 0;
          var push = function (x, y) { if (x < bx0 || x > bx1 || y < by0 || y > by1) return; var k = y * w + x; if (vis[k]) return; vis[k] = 1; q[qt++] = k; };
          for (var x = bx0; x <= bx1; x++) { push(x, by0); push(x, by1); }
          for (var y = by0; y <= by1; y++) { push(bx0, y); push(bx1, y); }
          while (qh < qt) {
            var k = q[qh++], idx = k * 4;
            if (d[idx + 3] <= 18) continue;
            var dist = Math.hypot(d[idx] - cr, d[idx + 1] - cg, d[idx + 2] - cb);
            if (dist > 60) continue;
            d[idx + 3] = dist < 34 ? 0 : Math.round((dist - 34) / 26 * d[idx + 3]);
            var px = k % w, py = (k - px) / w;
            push(px - 1, py); push(px + 1, py); push(px, py - 1); push(px, py + 1);
          }
          ctx.putImageData(im, 0, 0);
        }
      }
    }
    var im2 = ctx.getImageData(0, 0, w, h), d2 = im2.data, minX = w, minY = h, maxX = -1, maxY = -1;
    for (var yy = 0; yy < h; yy++) {
      for (var xx = 0; xx < w; xx++) {
        if (d2[(yy * w + xx) * 4 + 3] > 18) {
          if (xx < minX) minX = xx; if (xx > maxX) maxX = xx;
          if (yy < minY) minY = yy; if (yy > maxY) maxY = yy;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) return c;
    var pad = 4, sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad), sw = Math.min(w - sx, maxX - minX + 1 + pad * 2), sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
    var out = document.createElement("canvas"); out.width = sw; out.height = sh;
    out.getContext("2d").drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
    return out;
  }
  /** Genera resumen estrictamente anonimizado (solo puntajes, cero nombre/documento) para pegar en IA externa. */
  function textoPromptIA(m, E) {
    var ui = L(isPt(m)), r = resumen(m, E);
    var F = ficha(m, E), amb = "";
    F.forEach(function (f) { if (/[áâa]mbito|setting|contexte/i.test(f[0]) && f[1]) amb = f[1]; });
    var lineas = [
      ui.iaPrompt1,
      ui.iaPrompt2 + m.titulo + " (" + m.sub + ").",
      amb ? ui.iaPrompt3 + amb + "." : "",
      ui.iaPrompt4
    ];
    if (r && r.r && r.r.length) r.r.forEach(function (x) { lineas.push("- " + x[0] + ": " + x[1]); });
    lineas.push(ui.iaPrompt5);
    return lineas.filter(Boolean).join("\n");
  }
  /** Lo que lleva el QR: test, fecha, iniciales y puntajes. Nunca el nombre completo ni los textos. */
  function resumen(m, E) { if (m.sinQr) return null;
    var r = []; m.secciones.forEach(function (s) { s.b.forEach(function (b) { if (!GRAF[b.t] || r.length) return; r = (b.filas || []).filter(function (x) { return x && x.n; }).slice(0, 8).map(function (x) { return [String(x.n).replace(/\s*\([A-Z]\)$/, "").slice(0, 28), String(x.txt != null && x.txt !== "" ? x.txt : x.v != null ? x.v : "—").slice(0, 24)]; }); }); });
    var F = ficha(m, E), de = function (k) { var x = F.filter(function (f) { return k.test(f[0]); })[0]; return x ? x[1] : ""; }, q = de(/^(Persona|Pessoa|Person)/);
    return r.length ? { t: m.corto, f: de(/^(Fecha|Data|Date)/) || E.emision, q: !q || /^(an[oóô]nimo|anonymous|anonyme)$/i.test(q) ? "" : q.trim().split(/\s+/).slice(0, 4).map(function (x) { return x[0].toUpperCase() + "."; }).join(""), r: r, s: E.sal } : null;
  }
  async function sello(m, E) { var d = E.qr && resumen(m, E); if (!d) return null; try { if (!global.BivecSello) await trae("/shared/bivec-sello.js?v=20261229v366"); return await global.BivecSello.crear(d); } catch (e) { return null; } }
  function trae(u) { return new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }

  // ---------- vista previa editable unificada (v2: 2 modos claros + recortador de logo en vivo + frases inteligentes) ----------
  var CSS = ".bvi{position:fixed;inset:0;z-index:9990;background:#E6EBF1;display:flex;flex-direction:column;font:15.5px/1.5 Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1B2430;color-scheme:light}.bvi *{box-sizing:border-box}"
    + ".bvi-top{flex:none;display:flex;align-items:center;gap:10px;background:#fff;border-bottom:1px solid #DAE1EA;padding:8px 14px;flex-wrap:wrap}.bvi-top b{flex:1;min-width:140px;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#0F172A}"
    + ".bvi-modo{display:inline-flex;background:#EEF3F8;padding:3px;border-radius:10px;gap:3px;border:1px solid #D7E2EE}.bvi-modo button{min-height:36px!important;padding:0 12px!important;border:0!important;background:transparent!important;color:#475569!important;font-size:13.5px!important;border-radius:7px!important}.bvi-modo button[aria-selected=true]{background:#fff!important;color:#142B47!important;box-shadow:0 1px 3px rgba(15,23,42,.12)}"
    + ".bvi-tag{display:inline-block;margin-left:5px;padding:1px 6px;border-radius:999px;font-size:11px;font-weight:700;background:#CCFBF1;color:#0F766E}"
    + ".bvi button,.bvi label.bvi-b{font:600 14px/1.2 inherit;font-family:inherit;min-height:42px;padding:0 14px;border-radius:10px;border:1px solid #D7E2EE;background:#EEF3F8;color:#142B47;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px}.bvi button.p{background:#142B47;border-color:#142B47;color:#fff}.bvi button.teal{background:#0F766E;border-color:#0F766E;color:#fff}.bvi button.sm{min-height:34px;padding:0 10px;font-size:13px}.bvi button:disabled{opacity:.55;cursor:wait}.bvi :focus-visible{outline:3px solid #2563EB;outline-offset:2px}"
    + ".bvi-cuerpo{flex:1;min-height:0;display:grid;grid-template-columns:328px minmax(0,1fr)}.bvi-lado{background:#fff;border-right:1px solid #DAE1EA;overflow-y:auto;padding:16px 18px 28px}.bvi-lado h3{margin:0 0 4px;font-size:15.5px;color:#0F172A}.bvi-lado p{margin:0 0 12px;color:#5C6878;font-size:13.5px;line-height:1.45}.bvi-lado label.c{display:block;font-weight:600;font-size:13.5px;margin:0 0 10px;color:#1E293B}.bvi-lado input[type=text],.bvi-lado select{display:block;width:100%;min-height:40px;margin-top:4px;border:1px solid #B8C4D3;border-radius:8px;padding:7px 10px;font:15px inherit;font-family:inherit;background:#fff;color:#1B2430}"
    + ".bvi-logo{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:4px 0 12px}.bvi-logo img{max-width:118px;max-height:48px;border:1px solid #DAE1EA;border-radius:6px;padding:4px;background:repeating-conic-gradient(#F1F5F9 0% 25%,#fff 0% 50%) 50%/10px 10px}"
    + ".bvi-logo.tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.bvi-logo.tres img{grid-column:1/-1;justify-self:start}.bvi .bvi-logo label.bvi-b,.bvi .bvi-logo button{min-height:40px;padding:0 8px;font-size:13.5px;margin:0}"
    + ".bvi-ml{margin:0 0 14px}.bvi-ml summary{cursor:pointer;font-weight:600;font-size:13.5px;color:#0F766E;min-height:36px;display:flex;align-items:center}.bvi-ml .bvl h4{display:none}"
    + ".bvi-dat{display:none}.bvi.libre .bvi-dat:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;max-width:860px;margin:0 auto 12px;background:#fff;border:1px solid #DAE1EA;border-radius:10px;padding:10px 13px;font-size:14px}.bvi-dat p{margin:0;color:#46536A}.bvi-dat label.c{flex:1 1 220px;font-weight:600;font-size:13.5px;color:#1E293B}.bvi-dat .bvi-ck{flex:1 1 100%;margin:4px 0}.bvi-dat input[type=text]{display:block;width:100%;min-height:42px;margin-top:4px;border:1px solid #B8C4D3;border-radius:8px;padding:7px 10px;font:16px inherit;font-family:inherit;background:#fff;color:#1B2430}.bvi-dat .p{flex:1 1 100%}"
    + ".bvi-crop{background:#F8FAFC;border:1px solid #CBD5E1;border-radius:10px;padding:11px;margin:6px 0 14px}.bvi-crop-cv{display:block;width:100%;height:112px;border:1px solid #CBD5E1;border-radius:8px;cursor:grab;touch-action:none;background:repeating-conic-gradient(#E2E8F0 0% 25%,#fff 0% 50%) 50%/12px 12px}.bvi-crop-cv:active{cursor:grabbing}.bvi-crop-row{display:flex;gap:5px;margin:8px 0}.bvi-crop-row button{flex:1;min-height:32px;padding:0 6px;font-size:12px}.bvi-crop-row button.on{background:#142B47;color:#fff;border-color:#142B47}.bvi-crop-rng{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#475569;margin:6px 0}.bvi-crop-rng input{flex:1}"
    + ".bvi-pro{background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;padding:12px 13px;margin:8px 0 14px;font-size:13.5px;color:#134E4A}.bvi-pro b{display:block;margin-bottom:3px;color:#0F766E}.bvi-pro button{width:100%;margin-top:9px}"
    + ".bvi-ai-box{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:11px 12px;margin:10px 0 14px}.bvi-ai-box b{display:block;font-size:13.5px;color:#0F172A;margin-bottom:3px}.bvi-ai-box p{margin:0 0 8px;font-size:12.5px}.bvi-ai-box button{width:100%;margin-top:6px}"
    + ".bvi-ck{display:flex;gap:10px;align-items:flex-start;font-size:14px;margin:0 0 11px}.bvi-ck input{width:18px;height:18px;margin:2px 0 0;flex:none}"
    + ".bvi-hojas{overflow-y:auto;padding:16px 14px 56px}.bvi-ribbon{max-width:794px;margin:0 auto 10px;padding:9px 13px;border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:13.5px;line-height:1.4}"
    + ".bvi-ribbon.pro{background:#FFFBEB;border:1px solid #FDE68A;color:#92400E}.bvi-ribbon.free{background:#F0FDF4;border:1px solid #BBF7D0;color:#166534}.bvi-ribbon.falta{background:#EEF3F8;border:1px solid #CBD5E1;color:#142B47}"
    + ".bvi-hoja{position:relative;overflow:hidden;max-width:794px;margin:0 auto;background:#fff;box-shadow:0 2px 14px #0f172a24;padding:42px 54px 50px;font-family:Arial,Helvetica,sans-serif;font-size:14.5px;line-height:1.5}"
    + ".bvi-wm{position:absolute;inset:0;pointer-events:none;user-select:none;z-index:3;display:flex;flex-direction:column;justify-content:space-around;align-items:center;overflow:hidden}.bvi-wm span{transform:rotate(-32deg);font:800 34px/1 Inter,Arial,sans-serif;letter-spacing:.12em;color:rgba(20,43,71,.085);white-space:nowrap;padding:38px 0}"
    + ".bvi-run{display:flex;align-items:center;gap:12px;color:#5C6878;font-size:11.5px;border-bottom:1px solid #DAE1EA;padding-bottom:8px;margin-bottom:20px}.bvi-run img{max-height:56px;max-width:210px;object-fit:contain}.bvi-run span:last-child{margin-left:auto}"
    + ".bvi-hoja h1{font-size:21px;line-height:1.25;color:#1E3A5F;margin:0 0 3px;letter-spacing:0}.bvi-hoja .sub{color:#5C6878;margin:0 0 15px;font-size:13.5px}.bvi-fi{display:grid;grid-template-columns:1fr 1fr;gap:0 24px;background:#F4F7FA;border:1px solid #DAE1EA;border-radius:6px;padding:10px 15px;margin:0 0 8px}.bvi-fi div{display:flex;gap:7px;padding:4px 0;font-size:13.5px}.bvi-fi b{flex:none;max-width:52%}.bvi-fi span{flex:1;min-width:30px}"
    + ".bvi-s{position:relative}.bvi-s h2{font-size:15.5px;color:#1E3A5F;margin:24px 0 8px;padding-right:86px;line-height:1.3;letter-spacing:0}.bvi-s .q{position:absolute;right:0;top:-9px;min-height:36px;padding:0 9px;font-size:13px;font-weight:500;border:0;color:#5C6878;background:none;text-decoration:underline;text-underline-offset:3px}.bvi-s.o>*:not(h2):not(.q){display:none}.bvi-s.o h2{color:#8A97A8;text-decoration:line-through}"
    + ".bvi-ed{border-radius:5px;outline:1px dashed #B8C4D3;outline-offset:4px;margin:8px 0 13px;white-space:pre-wrap;min-height:22px;cursor:text}.bvi-ed:hover{background:#F8FAFC}.bvi-ed:focus{outline:2px solid #2563EB;background:#fff}.bvi-fi .bvi-ed{margin:0;outline-offset:1px;padding-left:4px}.bvi-ed:empty{background:#FFF3C4}.bvi-ed:empty::before{content:attr(data-pide);color:#6B5A16}.bvi-hoja .bvi-fi .bvi-ed:empty{background:none}.bvi-fi .bvi-ed:empty::before{color:#6B7786}"
    + ".bvi-hoja table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:13px}.bvi-hoja th{background:#1E3A5F;color:#fff;text-align:left;padding:7px 9px;border:1px solid #1E3A5F}.bvi-hoja td{padding:6px 9px;border:1px solid #DAE1EA;vertical-align:middle;color:#1B2430}.bvi-hoja tbody tr:nth-child(even) td{background:#F4F7FA}.bvi-hoja tr.m td{background:#EEF3F8!important}.bvi-hoja svg{display:block;width:100%;height:auto;margin:10px 0 12px}.bvi-hoja .nota{color:#5C6878;font-size:12.5px;margin:0 0 12px}.bvi-hoja .fijo{margin:0 0 11px}.bvi-firma{text-align:center;margin:54px auto 0;max-width:360px;border-top:1px solid #5C6878;padding-top:8px;font-size:13px;color:#5C6878}.bvi-firma b{display:block;color:#1B2430;font-size:14.5px}"
    + ".bvi-fr{margin:-4px 0 15px;font-family:Inter,-apple-system,sans-serif}.bvi-fr summary{display:inline-flex;align-items:center;min-height:38px;color:#0F766E;font-weight:600;font-size:13.5px;cursor:pointer;list-style:none}.bvi-fr summary::-webkit-details-marker{display:none}.bvi-fr summary::before{content:'+';margin-right:7px;font-size:18px}.bvi-fr[open] summary::before{content:'−'}.bvi-fr div{display:flex;flex-wrap:wrap;gap:7px}.bvi .bvi-fr button{min-height:38px;padding:7px 12px;font-size:13.5px;font-weight:500;text-align:left;justify-content:flex-start;line-height:1.35}.bvi .bvi-fr button[disabled]{opacity:.45;cursor:default}.bvi-qr{display:flex;align-items:center;justify-content:center;gap:10px;margin:16px auto 0;max-width:360px;border:1px dashed #B8C4D3;border-radius:8px;padding:10px 12px;font-size:12.5px;color:#5C6878;text-align:left}.bvi-ck small{color:#5C6878;font-size:12.5px}"
    + ".bvi-solo{display:none!important}.bvi-tb{overflow-x:auto}.bvi-acc{display:contents}.bvi-top .x svg,.bvi-acc .ve{display:none}"
    + ".bvi-avi{position:absolute;left:50%;bottom:24px;z-index:30;margin:0;width:max-content;max-width:min(460px,calc(100% - 28px));padding:12px 16px;border-radius:12px;background:#0F172A;color:#fff;font-size:14.5px;line-height:1.4;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,.3);opacity:0;visibility:hidden;transform:translate(-50%,10px);transition:opacity .18s,transform .18s;pointer-events:none}.bvi-avi.si{opacity:1;visibility:visible;transform:translate(-50%,0)}.bvi-avi.mal{background:#991B1B}@media(prefers-reduced-motion:reduce){.bvi-avi{transition:none}}"
    + "@media(max-width:860px){.bvi button,.bvi label.bvi-b{border-radius:12px!important}.bvi{padding-bottom:calc(68px + env(safe-area-inset-bottom,0px))}.bvi-top{gap:8px;padding:7px 10px 9px}.bvi-top b{min-width:0;font-size:16px}.bvi .bvi-top .x{width:44px;min-height:44px;padding:0;border:0;background:none}.bvi-top .x svg{display:block}.bvi-top .x span{display:none}.bvi .bvi-top .gua{flex:none;min-height:40px;padding:0 13px;background:none}.bvi-modo{order:2;width:100%}.bvi-modo button{flex:1;min-height:40px!important}.bvi-acc{position:absolute;left:0;right:0;bottom:0;z-index:6;display:flex;gap:8px;padding:9px 12px calc(9px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #DAE1EA;box-shadow:0 -4px 16px rgba(15,23,42,.06)}.bvi .bvi-acc .g{flex:1 1 auto;min-height:50px;padding:0 10px;font-size:15px}.bvi-acc .bvi-solo{flex:0 1 auto!important}.bvi.lado .bvi-acc .va,.bvi:not(.lado) .bvi-acc .ve{display:none}.bvi.lado .bvi-acc .ve{display:inline}.bvi-avi{bottom:calc(82px + env(safe-area-inset-bottom,0px))}.bvi-dat:not(:has(input)){flex-wrap:nowrap!important}.bvi-dat button{flex:none;white-space:nowrap}.bvi-lado>.bvi-solo{display:none!important}.bvi-solo{display:inline-flex!important}.bvi-cuerpo{display:block;position:relative;overflow:hidden}.bvi-lado{position:absolute;inset:0;z-index:4;border:0;display:none}.bvi.lado .bvi-lado{display:block}.bvi-hojas{height:100%;padding:10px 8px 48px}.bvi-hoja{padding:20px 15px 36px;font-size:14.5px}.bvi-fi{grid-template-columns:1fr}.bvi-hoja th,.bvi-hoja td{padding:6px 7px;font-size:12.5px}.bvi-gr{overflow-x:auto}.bvi-gr svg{min-width:520px}.bvi-wm span{font-size:22px}}"
    + ".bvi-pdf,.bvi-lupa{display:none}.bvi.libre .bvi-cuerpo{display:block;position:relative;overflow:hidden}.bvi.libre .bvi-lado,.bvi.libre #bviRibbons,.bvi.libre .bvi-hoja{display:none!important}.bvi-top .g.teal{white-space:nowrap}.bvi.libre .bvi-hojas{height:100%;overflow:auto;padding:14px 10px 90px}.bvi.libre .bvi-pdf{display:block;width:100%;max-width:860px;margin:0 auto}.bvi.libre .bvi-lupa{position:absolute;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;background:#fff;border-radius:14px;box-shadow:0 6px 22px #0f172a40;overflow:hidden}.bvi .bvi-lupa button{width:50px;min-height:46px;padding:0;border:0;border-radius:0!important;background:#fff;font-size:22px}.bvi-esp{text-align:center;color:#46536A;padding:70px 16px;margin:0}";

  var CANDADO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var act = null, ign = 0;
  function paywallActivo() { var p = document.getElementById("bivecPaywallModal"); return !!(window.__bpwClosing || (p && p.classList.contains("open"))); }
  function cierra(vuelve) { if (!act) return; var a = act; act = null; a.el.remove(); document.documentElement.style.overflow = a.ov; if (vuelve !== false && history.state && history.state.bviInforme) { ign = 1; setTimeout(function () { ign = 0; }, 900); history.back(); } if (a.foco && a.foco.focus) a.foco.focus(); }
  window.addEventListener("popstate", function (e) { if (ign) { ign = 0; e.stopImmediatePropagation(); return; } if (!act || (global.BivecVisor && global.BivecVisor.abierto())) return; if ((e && e.state && e.state.bviInforme) || paywallActivo()) return; e.stopImmediatePropagation(); cierra(false); }, true);
  document.addEventListener("keydown", function (e) { if (act && e.key === "Escape" && !paywallActivo()) cierra(); });

  function cryptoSal() {
    if (global.crypto && global.crypto.getRandomValues) {
      var b = new Uint8Array(8);
      global.crypto.getRandomValues(b);
      return Array.prototype.map.call(b, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    }
    return Math.random().toString(36).slice(2, 10);
  }

  function tienePaseInforme(kb) {
    try {
      var arr = JSON.parse(localStorage.getItem("bivec:report_pass_grants") || "[]");
      if (!Array.isArray(arr) || !arr.length) return false;
      var now = Date.now();
      for (var i = 0; i < arr.length; i++) {
        var g = arr[i];
        if (!g || now - Number(g.ts || 0) > 30 * 86400000) continue;
        if (g.kb === kb) return true;
        if (g.kb === "*" && now - Number(g.ts || 0) < 1800000) {
          g.kb = kb;
          try { localStorage.setItem("bivec:report_pass_grants", JSON.stringify(arr)); } catch (e2) {}
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  var K_SAVED = "bivec:saved_reports_v1", TTL_SAVED = 30 * 86400000, MAX_SAVED = 8, _svMounts = [];
  function normPath(p) { return String(p || "/").replace(/index\.html$/i, "").replace(/\/+$/, "") || "/"; }
  function leeGuardados() {
    try {
      var arr = JSON.parse(localStorage.getItem(K_SAVED) || "[]");
      if (!Array.isArray(arr)) return [];
      var now = Date.now(), dirty = false, out = [];
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (!it || !it.kb || !it.m || now - Number(it.ts || 0) > TTL_SAVED) { dirty = true; continue; }
        if (!it.paid && tienePaseInforme(it.kb)) { it.paid = true; dirty = true; }
        out.push(it);
      }
      if (dirty) try { localStorage.setItem(K_SAVED, JSON.stringify(out)); } catch (e2) {}
      return out;
    } catch (e) { return []; }
  }
  function guardaSnapshot(m, kb, E, paid) {
    if (!m || !kb) return false;
    try {
      var cur = leeGuardados(), prev = null, rest = [];
      for (var i = 0; i < cur.length; i++) {
        if (cur[i].kb === kb) prev = cur[i];
        else rest.push(cur[i]);
      }
      var persona = (E && E.ficha && E.ficha[0]) || (m.ficha && m.ficha[0] && m.ficha[0][1]) || (prev && prev.persona) || "";
      var fecha = (prev && prev.fecha) || "";
      if (!fecha && m.ficha) {
        for (var j = 0; j < m.ficha.length; j++) {
          if (m.ficha[j] && /fecha|date|data/i.test(String(m.ficha[j][0] || ""))) { fecha = String((E && E.ficha && E.ficha[j]) || m.ficha[j][1] || ""); break; }
        }
      }
      if (!fecha) try { fecha = new Date().toLocaleDateString(); } catch (e0) { fecha = ""; }
      var snap = {
        kb: kb,
        path: normPath(typeof location !== "undefined" ? location.pathname : (prev && prev.path) || "/"),
        lang: XI ? XI.lang : (isPt(m) ? "pt" : "es"),
        test: String(m.test || ""),
        corto: String(m.corto || m.titulo || "Informe").slice(0, 90),
        persona: String(persona || "").slice(0, 80),
        fecha: String(fecha || "").slice(0, 40),
        paid: !!(paid || (prev && prev.paid) || tienePaseInforme(kb)),
        ts: Date.now(),
        m: JSON.parse(JSON.stringify(m))
      };
      var next = [snap].concat(rest).slice(0, MAX_SAVED);
      try {
        localStorage.setItem(K_SAVED, JSON.stringify(next));
      } catch (qErr) {
        // Si localStorage está casi lleno, priorizar informes pagados recientes.
        var trimmed = [snap].concat(rest.filter(function (x) { return x.paid; })).slice(0, 3);
        localStorage.setItem(K_SAVED, JSON.stringify(trimmed));
      }
      refrescaGuardados();
      return true;
    } catch (e) { return false; }
  }
  function borraGuardado(kb) {
    if (!kb) return;
    try {
      var next = leeGuardados().filter(function (x) { return x.kb !== kb; });
      if (next.length) localStorage.setItem(K_SAVED, JSON.stringify(next));
      else localStorage.removeItem(K_SAVED);
      localStorage.removeItem(kb);
      sessionStorage.removeItem(kb);
    } catch (e) {}
    refrescaGuardados();
  }
  var SV_CSS = '.bvi-sv{margin:0 0 1.15rem;padding:.95rem 1.05rem;border:1px solid #cbd5e1;border-left:4px solid #0f766e;border-radius:14px;background:#f8fafc;color:#0f172a;font-family:inherit;text-align:left}'
    + '.bvi-sv.is-draft{border-left-color:#1e3a5f}'
    + '.bvi-sv-h{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap;margin:0 0 .55rem}'
    + '.bvi-sv-t{margin:0;font-size:.9375rem;font-weight:700;color:#0f172a;line-height:1.3}'
    + '.bvi-sv-list{display:flex;flex-direction:column;gap:.55rem}'
    + '.bvi-sv-row{display:flex;align-items:center;justify-content:space-between;gap:.65rem;flex-wrap:wrap;padding:.65rem .75rem;border:1px solid #e2e8f0;border-radius:11px;background:#fff}'
    + '.bvi-sv-meta{min-width:180px;flex:1 1 200px}'
    + '.bvi-sv-name{font-size:.875rem;font-weight:700;color:#0f172a;line-height:1.35}'
    + '.bvi-sv-sub{font-size:.8125rem;color:#475569;margin-top:.15rem}'
    + '.bvi-sv-badge{display:inline-flex;align-items:center;padding:.15rem .5rem;border-radius:999px;font-size:.75rem;font-weight:700;margin-right:.4rem;vertical-align:middle}'
    + '.bvi-sv-badge.is-paid{background:#dcfce7;color:#166534}'
    + '.bvi-sv-badge.is-draft{background:#e2e8f0;color:#334155}'
    + '.bvi-sv-acts{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}'
    + '.bvi-sv-open{min-height:40px;padding:.45rem .9rem;border:0;border-radius:10px;background:#142b47;color:#fff;font:600 .84rem/1.2 inherit;cursor:pointer}'
    + '.bvi-sv-open:hover{background:#1e3a5f}'
    + '.bvi-sv-del{min-height:40px;padding:.45rem .7rem;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#475569;font:500 .8125rem/1.2 inherit;cursor:pointer}'
    + '.bvi-sv-del:hover{background:#f1f5f9;color:#0f172a}'
    + '.bvi-sv-note{margin:.55rem 0 0;font-size:.78rem;color:#475569;line-height:1.45}'
    + '[data-theme="dark"] .bvi-sv{background:#131c2e;border-color:#2c3a52;border-left-color:#14b8a6;color:#e2e8f0}'
    + '[data-theme="dark"] .bvi-sv-t,[data-theme="dark"] .bvi-sv-name{color:#f1f5f9}'
    + '[data-theme="dark"] .bvi-sv-row{background:#0f172a;border-color:#253349}'
    + '[data-theme="dark"] .bvi-sv-sub,[data-theme="dark"] .bvi-sv-note{color:#94a3b8}'
    + '[data-theme="dark"] .bvi-sv-badge.is-paid{background:#064e3b;color:#a7f3d0}'
    + '[data-theme="dark"] .bvi-sv-badge.is-draft{background:#1e293b;color:#cbd5e1}'
    + '[data-theme="dark"] .bvi-sv-open{background:#0f766e;color:#fff}'
    + '[data-theme="dark"] .bvi-sv-del{background:#1e293b;border-color:#334155;color:#cbd5e1}';
  function aseguraSvCss() {
    if (typeof document === "undefined" || document.getElementById("bviSvCss")) return;
    var s = document.createElement("style"); s.id = "bviSvCss"; s.textContent = SV_CSS; document.head.appendChild(s);
  }
  function pintaGuardadosEn(host, opts) {
    if (!host || typeof document === "undefined") return;
    opts = opts || {};
    var all = leeGuardados();
    var curPath = normPath(typeof location !== "undefined" ? location.pathname : "/");
    var items = opts.todos ? all : all.filter(function (x) { return normPath(x.path) === curPath; }).slice(0, 3);
    if (!items.length) { host.innerHTML = ""; host.hidden = true; return; }
    aseguraSvCss();
    var pt = isPt(items[0].m), ui = L(pt);
    var anyPaid = items.some(function (x) { return !!x.paid; });
    var title = opts.todos ? ui.svTitCta : (anyPaid ? ui.svTitPag : ui.svTitBor);
    var rows = items.map(function (it) {
      var badge = '<span class="bvi-sv-badge ' + (it.paid ? "is-paid" : "is-draft") + '">' + esc(it.paid ? ui.svBadgePag : ui.svBadgeBor) + '</span>';
      var subParts = [];
      if (it.persona) subParts.push(it.persona);
      if (it.fecha) subParts.push(it.fecha);
      return '<div class="bvi-sv-row" data-sv-kb="' + esc(it.kb) + '">'
        + '<div class="bvi-sv-meta"><div class="bvi-sv-name">' + badge + esc(it.corto) + '</div>'
        + (subParts.length ? '<div class="bvi-sv-sub">' + esc(subParts.join(" · ")) + '</div>' : '')
        + '</div>'
        + '<div class="bvi-sv-acts">'
        + '<button type="button" class="bvi-sv-open" data-sv-open="' + esc(it.kb) + '">' + esc(it.paid ? ui.svAbrir : ui.svAbrirBor) + '</button>'
        + '<button type="button" class="bvi-sv-del" data-sv-del="' + esc(it.kb) + '">' + esc(ui.svQuitar) + '</button>'
        + '</div></div>';
    }).join("");
    host.hidden = false;
    host.innerHTML = '<section class="bvi-sv' + (anyPaid ? "" : " is-draft") + '" aria-label="' + esc(title) + '">'
      + '<div class="bvi-sv-h"><h2 class="bvi-sv-t">' + esc(title) + '</h2></div>'
      + '<div class="bvi-sv-list">' + rows + '</div>'
      + '<p class="bvi-sv-note">' + esc(ui.svNota) + '</p>'
      + '</section>';
    if (!host._bviSvBound) {
      host._bviSvBound = 1;
      host.addEventListener("click", function (ev) {
        var ob = ev.target.closest && ev.target.closest("[data-sv-open]");
        if (ob) {
          var kb0 = ob.getAttribute("data-sv-open");
          var found = leeGuardados().filter(function (x) { return x.kb === kb0; })[0];
          if (found && found.m) abrir(found.m, { directo: true, pro: !!(found.paid || tienePaseInforme(found.kb)) });
          return;
        }
        var db = ev.target.closest && ev.target.closest("[data-sv-del]");
        if (db) {
          borraGuardado(db.getAttribute("data-sv-del"));
        }
      });
    }
  }
  function montarGuardados(destino, opts) {
    if (typeof document === "undefined") return;
    opts = opts || {};
    if (!opts.todos && typeof location !== "undefined" && /[?&](?:estudio|panel)=/i.test(location.search || "")) return;
    var host = destino;
    if (!host) {
      host = document.getElementById("bviSavedAutoHost");
      if (!host) {
        var anchor = document.getElementById("startTitle") || document.querySelector(".bpt-hero") || document.querySelector("main h1");
        if (!anchor || !anchor.parentNode) return;
        host = document.createElement("div");
        host.id = "bviSavedAutoHost";
        host.hidden = true;
        if (anchor.classList && anchor.classList.contains("bpt-hero")) anchor.parentNode.insertBefore(host, anchor);
        else anchor.parentNode.insertBefore(host, anchor);
      }
    }
    var rec = { host: host, opts: opts };
    if (!_svMounts.some(function (r) { return r.host === host; })) _svMounts.push(rec);
    pintaGuardadosEn(host, opts);
  }
  function refrescaGuardados() {
    for (var i = 0; i < _svMounts.length; i++) pintaGuardadosEn(_svMounts[i].host, _svMounts[i].opts);
    if (!_svMounts.length && typeof document !== "undefined" && document.readyState !== "loading") {
      try { montarGuardados(null, {}); } catch (e) {}
    }
  }

  function abrir(m, o) {
    o = o || {}; if (act) cierra(false);
    var pt = isPt(m), ui = L(pt);
    var oldCss = document.getElementById("bviCss");
    if (oldCss) oldCss.textContent = CSS;
    else { var st = document.createElement("style"); st.id = "bviCss"; st.textContent = CSS; document.head.appendChild(st); }
    var sinCobro = Boolean(o.sinCobro || m.test === "rses");
    var E = decideFirma(m, estado(m)), kb = "bivec:informe_borrador:" + m.archivo + ":" + huella(JSON.stringify([m.ficha, m.secciones])), pro = function () { return !sinCobro && (tienePaseInforme(kb) || (typeof o.pro === "function" ? !!o.pro() : !!o.pro)); };
    try { var g = JSON.parse(sessionStorage.getItem(kb) || "null"); if (g) ["texto", "ficha", "oculta"].forEach(function (k) { E[k] = g[k] || {}; }); if (g) E.sal = g.sal || ""; } catch (e) {}
    if (!E.sal) E.sal = cryptoSal();
    // Modo activo: "pro" si ya tiene plan o ya subió logo; "free" si inicia limpio sin plan.
    var modo = (!sinCobro && (pro() || E.logo)) ? "pro" : "free";
    // «directo»: la pestaña gratis enseña el PDF ya hecho, sin nada que rellenar; editar es la otra pestaña.
    var directo = !!o.directo; if ((directo && !pro()) || sinCobro) modo = "free";
    try { var g2 = JSON.parse(localStorage.getItem(kb) || "null"); if (g2 && Date.now() - g2.t < 2592e6 && !sessionStorage.getItem(kb)) ["texto", "ficha", "oculta"].forEach(function (k) { E[k] = g2[k] || {}; }); } catch (e) {}
    var crop = null; // { src, img, ratio, zoom, dx, dy, stripBg }
    var el = document.createElement("div"); el.className = "bvi no-print"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", ui.ariaDlg);
    var guarda = function () {
      try { sessionStorage.setItem(kb, JSON.stringify({ texto: E.texto, ficha: E.ficha, oculta: E.oculta, sal: E.sal })); } catch (e) {}
      try { if (localStorage.getItem(kb) || tienePaseInforme(kb)) localStorage.setItem(kb, JSON.stringify({ texto: E.texto, ficha: E.ficha, oculta: E.oculta, t: Date.now() })); } catch (e) {}
      try { localStorage.setItem(K_PROF, JSON.stringify({ prof: E.prof, registro: E.registro, pais: E.pais, centro: E.centro, qr: E.qr ? 1 : 0, firma: E.eligio ? (E.firma ? 1 : 0) : lee(K_PROF).firma })); } catch (e) {}
    };
    // Los avisos salen sobre el informe. Antes iban a la página de atrás y nadie los veía.
    var aviso = function (t, mal) {
      if (!t) return; if (!act || act.el !== el) { if (o.aviso) o.aviso(t, mal); return; }
      var c = el.querySelector(".bvi-avi"); c.className = "bvi-avi" + (mal ? " mal" : ""); c.textContent = t; void c.offsetWidth; c.classList.add("si");
      clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove("si"); }, mal ? 6000 : 3600);
    };
    var CERRAR = function () { return '<button type="button" class="x" data-a="cerrar" aria-label="' + esc(ui.cerrar) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>' + esc(ui.cerrar) + '</span></button><b>' + esc(m.corto) + '</b>'; };
    var LADO = function (t) { return '<button type="button" class="g bvi-solo" data-a="lado"><span class="va">' + esc(t) + '</span><span class="ve">' + esc(ui.volverHoja) + '</span></button>'; };

    var precioTxt = function () { return "Word + PDF" + (global.BivecPrecios ? (XI && XI.lang === "fr" ? " · " + global.BivecPrecios.informe + "\u00a0$" : " · $" + global.BivecPrecios.informe) : ""); };
    var wordLogoPill = function () {
      var p = global.BivecPrecios ? global.BivecPrecios.informe : (XI ? 5 : 3);
      if (XI && XI.lang === "fr") return "Word + logo · " + p + "\u00a0$";
      if (XI) return "Word + logo · $" + p;
      return pt ? ("Word + logo · $" + p) : ("Word + tu logo · $" + p);
    };
    // Cuántas personas llegan a cada paso (sin datos personales): abrir, editar, descargar gratis y tocar pagar.
    var mide = function (ev) { try { global.BivecOps.trackOnce(ev); } catch (e) {} };
    mide("inf_abre");

    function renderTop() {
      var P = pro(), top = el.querySelector(".bvi-top");
      if (!top) return;
      if (directo) {
        el.classList.toggle("libre", !P && modo === "free"); if (!P && modo === "free") el.classList.remove("lado");
        top.innerHTML = CERRAR()
          + (P || sinCobro ? "" : '<div class="bvi-modo" role="tablist" aria-label="' + esc(ui.ariaModo) + '"><button type="button" role="tab" data-modo="free" aria-selected="' + (modo === "free") + '">' + esc(ui.pdfGratis) + '</button><button type="button" role="tab" data-modo="pro" aria-selected="' + (modo === "pro") + '">' + esc(ui.edTab) + '</button></div>')
          + (P || (!sinCobro && modo === "pro") ? '<button type="button" class="g gua" data-a="guardar">' + esc(ui.guardarB) + '</button>' : "")
          + '<div class="bvi-acc">' + (P || (!sinCobro && modo === "pro") ? LADO(m.firma === false ? "Logo" : ui.datBtn) : "")
          + (P ? '<button type="button" class="g" data-a="word">Word</button><button type="button" class="g p" data-a="pdf">' + esc(ui.bajarPdf) + '</button>' : (!sinCobro && modo === "pro") ? '<button type="button" class="g teal" data-a="pagar">' + CANDADO + precioTxt() + "</button>" : ((!sinCobro ? '<button type="button" class="g teal" data-modo="pro">' + esc(wordLogoPill()) + '</button>' : '') + '<button type="button" class="g p" data-a="libre">' + esc(ui.bajarPdfGratis) + '</button>')) + "</div>";
        return;
      }
      var ctas = "";
      if (P) {
        ctas = '<button type="button" class="g" data-a="word">Word (.docx)</button><button type="button" class="g p" data-a="pdf">' + esc(ui.bajarPdf) + '</button>';
      } else if (!sinCobro && modo === "pro") {
        ctas = '<button type="button" class="g teal" data-a="pagar">' + CANDADO + esc(ui.desbloquear) + '</button>';
      } else {
        ctas = (!sinCobro ? '<button type="button" class="g teal" data-modo="pro">' + esc(wordLogoPill()) + '</button>' : '') + '<button type="button" class="g p" data-a="pdf">' + esc(ui.bajarPdfGratis) + '</button>';
      }
      top.innerHTML = CERRAR()
        + (P || sinCobro ? "" : '<div class="bvi-modo" role="tablist" aria-label="' + esc(ui.ariaModo) + '"><button type="button" role="tab" data-modo="free" aria-selected="' + (modo === "free") + '">' + esc(ui.pdfGratis) + '</button><button type="button" role="tab" data-modo="pro" aria-selected="' + (modo === "pro") + '">' + esc(ui.tuMarcaWord) + '</button></div>')
        + '<div class="bvi-acc">' + LADO(ui.logoFirma) + ctas + "</div>";
    }

    function cropHtml() {
      if (!crop) return "";
      return '<div class="bvi-crop" id="bviCropBox"><strong style="display:block;font-size:13px;margin-bottom:5px;color:#0F172A;">' + esc(ui.cropTitle) + '</strong>'
        + '<canvas class="bvi-crop-cv" id="bviCropCv" width="520" height="224"></canvas>'
        + '<div class="bvi-crop-row"><button type="button" data-crat="free" class="' + (crop.ratio === "free" ? "on" : "") + '">' + esc(ui.orig) + '</button><button type="button" data-crat="wide" class="' + (crop.ratio === "wide" ? "on" : "") + '">' + esc(ui.horiz) + '</button><button type="button" data-crat="sq" class="' + (crop.ratio === "sq" ? "on" : "") + '">' + esc(ui.cuad) + '</button></div>'
        + '<label class="bvi-crop-rng"><span>Zoom</span><input type="range" id="bviCropZoom" min="1" max="2.6" step="0.05" value="' + crop.zoom + '" /></label>'
        + '<label class="bvi-ck" style="margin:6px 0 8px;font-size:13px;"><input type="checkbox" id="bviCropBg"' + (crop.stripBg ? " checked" : "") + ' /><span>' + esc(ui.stripBg) + '</span></label>'
        + '<div style="display:flex;gap:6px;"><button type="button" class="sm p" style="flex:1;" data-a="cropok">' + esc(ui.aplicarLogo) + '</button><button type="button" class="sm" data-a="cropno">' + esc(ui.cancelar) + '</button></div></div>';
    }

    function dibujaCrop(paraExportar) {
      if (!crop || !crop.img) return null;
      var W = paraExportar ? 700 : 520;
      var H = crop.ratio === "sq" ? (paraExportar ? 420 : 224) : (crop.ratio === "wide" ? (paraExportar ? 240 : 180) : (paraExportar ? 320 : 224));
      var cv = paraExportar ? document.createElement("canvas") : el.querySelector("#bviCropCv");
      if (!cv) return null;
      if (paraExportar) { cv.width = W; cv.height = H; }
      var ctx = cv.getContext("2d"), cw = cv.width, ch = cv.height;
      ctx.clearRect(0, 0, cw, ch);
      var iw = crop.img.naturalWidth || crop.img.width, ih = crop.img.naturalHeight || crop.img.height;
      var baseScale = Math.min(cw / iw, ch / ih);
      var sc = baseScale * crop.zoom;
      var dw = iw * sc, dh = ih * sc;
      var ox = (cw - dw) / 2 + crop.dx * (cw / 260), oy = (ch - dh) / 2 + crop.dy * (ch / 112);
      ctx.drawImage(crop.img, ox, oy, dw, dh);
      if (crop.stripBg || paraExportar) {
        var clean = limpiarFondoCanvas(cv, crop.stripBg);
        if (paraExportar) return clean.toDataURL("image/png");
        ctx.clearRect(0, 0, cw, ch);
        var sc2 = Math.min((cw - 16) / clean.width, (ch - 16) / clean.height);
        ctx.drawImage(clean, (cw - clean.width * sc2) / 2, (ch - clean.height * sc2) / 2, clean.width * sc2, clean.height * sc2);
      }
      return null;
    }

    function wireCropCanvas() {
      var cv = el.querySelector("#bviCropCv");
      if (!cv || !crop) return;
      dibujaCrop(false);
      var drag = null;
      cv.addEventListener("pointerdown", function (ev) { drag = { x: ev.clientX, y: ev.clientY, dx: crop.dx, dy: crop.dy }; cv.setPointerCapture && cv.setPointerCapture(ev.pointerId); });
      cv.addEventListener("pointermove", function (ev) { if (!drag) return; crop.dx = drag.dx + (ev.clientX - drag.x); crop.dy = drag.dy + (ev.clientY - drag.y); dibujaCrop(false); });
      cv.addEventListener("pointerup", function () { drag = null; });
      cv.addEventListener("pointercancel", function () { drag = null; });
      var zr = el.querySelector("#bviCropZoom");
      if (zr) zr.addEventListener("input", function () { crop.zoom = Number(zr.value) || 1; dibujaCrop(false); });
      var bg = el.querySelector("#bviCropBg");
      if (bg) bg.addEventListener("change", function () { crop.stripBg = bg.checked; dibujaCrop(false); });
    }

    function lado() {
      var P = pro();
      var faltaN = faltan(m, E).length;
      var datos = m.firma === false ? "" : '<h3>' + esc(ui.quienFirma) + '</h3><p>' + esc(ui.quienFirmaSub) + '</p>'
        + '<label class="bvi-ck"><input type="checkbox" data-firma ' + (E.firma ? "checked" : "") + '><span>' + esc(ui.soyPro) + '</span></label><label class="c">' + esc(ui.prof) + '<input type="text" data-e="prof" maxlength="90" value="' + esc(E.prof) + '" placeholder="' + esc(ui.profPh) + '"></label><label class="c">' + esc(ui.pais) + '<select data-e="pais">' + Object.keys(paisesDe(pt)).map(function (k) { return '<option value="' + k + '"' + (k === E.pais ? " selected" : "") + ">" + paisesDe(pt)[k] + "</option>"; }).join("") + '</select></label><label class="c"><span id="bviReg">' + esc(regLbl(E.pais, pt)) + '</span><input type="text" data-e="registro" maxlength="60" value="' + esc(E.registro) + '"></label><label class="c">' + esc(ui.centro) + '<input type="text" data-e="centro" maxlength="90" value="' + esc(E.centro) + '"></label>';
      return datos + '<h3>' + esc(ui.tuLogo) + '</h3><p>' + esc(P ? ui.logoSubPro : ui.logoSubFree) + '</p><div class="bvi-logo' + (E.logo ? " tres" : "") + '">' + (E.logo ? '<img src="' + esc(E.logo) + '" alt="Logo">' : "") + '<label class="bvi-b sm">' + esc(E.logo ? ui.cambiar : ui.subirLogo) + '<input type="file" accept="image/png,image/jpeg,image/webp" data-logo hidden></label>' + (E.logo ? '<button type="button" class="sm" data-a="recortar">' + esc(ui.recortar) + '</button><button type="button" class="sm" data-a="sinlogo">' + esc(ui.quitar) + '</button>' : "") + "</div>"
        + cropHtml()
        + (crop ? "" : '<details class="bvi-ml"' + (E.logo ? "" : " open") + '><summary>' + esc(ui.misLogos) + '</summary><div id="bviLogos"></div></details>')
        + (P ? "" : (modo === "free"
            ? '<div class="bvi-pro"><b>' + esc(ui.vGratisTit) + '</b>' + esc(ui.vGratisBody) + '<button type="button" class="teal sm" data-modo="pro">' + esc(ui.probarPro) + '</button></div>'
            : '<div class="bvi-pro"><b>' + esc(ui.vProTit) + '</b>' + esc(ui.vProBody) + '<button type="button" class="teal sm" data-a="pagar">' + (directo ? precioTxt() : esc(ui.desbloquear)) + '</button></div>'))
        + (m.sinQr ? "" : '<label class="bvi-ck"><input type="checkbox" data-qr ' + (E.qr ? "checked" : "") + "><span>" + esc(ui.incQr) + "<br><small>" + esc(ui.incQrSub) + "</small></span></label>")
        + '<div class="bvi-ai-box"><b>' + esc(ui.asistTit) + '</b><p>' + esc(ui.asistSub) + '</p>'
        + (faltaN ? '<button type="button" class="sm p" data-a="autollenar">' + esc(faltaN === 1 ? ui.rellenar1 : ui.rellenarN(faltaN)) + '</button>' : '<button type="button" class="sm" data-a="autollenar">' + esc(ui.sugerirTodo) + '</button>')
        + '<button type="button" class="sm" data-a="copiaria">' + esc(ui.copiarIa) + '</button></div>'
        + '<button type="button" class="bvi-solo p" data-a="lado" style="width:100%">' + esc(ui.volverHoja) + '</button>';
    }

    function hoja() {
      var P = pro(), vistaPro = P || modo === "pro", esMuestra = !P && modo === "pro", n = 0;
      var wm = esMuestra ? '<div class="bvi-wm" aria-hidden="true"><span>' + esc(ui.wm) + '</span><span>' + esc(ui.wm) + '</span><span>' + esc(ui.wm) + '</span></div>' : "";
      var h = wm + '<div class="bvi-run">' + (vistaPro && E.logo ? '<img src="' + esc(E.logo) + '" alt="Logo">' : "") + "<span>" + esc(cabeza(m, vistaPro, E)) + "</span><span>" + esc(ui.confidencial) + "</span></div><h1>" + esc(m.titulo) + '</h1><p class="sub">' + esc(m.sub) + '</p><div class="bvi-fi">' + ficha(m, E).map(function (f, i) { return "<div><b>" + esc(f[0]) + ':</b><span class="bvi-ed" contenteditable="true" role="textbox" aria-label="' + esc(f[0]) + '" data-f="' + i + '" data-pide="' + esc(ui.completar) + '">' + esc(f[1]) + "</span></div>"; }).join("") + "</div>";
      var firmado = 0; function firmaH() { firmado = 1;
        if (!E.firma && m.firma !== false && directo) h += '<div class="bvi-firma"><button type="button" data-a="firmar">' + esc(ui.ponFirma) + '</button></div>';
        if (E.firma) h += '<div class="bvi-firma"><b>' + esc(E.prof || ui.nomProf) + "</b>" + esc(regLbl(E.pais, pt)) + ": " + esc(E.registro || ui.porCompletar) + (E.centro ? "<br>" + esc(E.centro) : "") + "<br>" + esc(ui.fechaEmision) + esc(E.emision) + "</div>";
        if (E.qr && resumen(m, E)) h += '<div class="bvi-qr">' + esc(ui.qrBox) + '</div>';
      }
      m.secciones.forEach(function (s, i) {
        if (s.anexo && !firmado) firmaH();
        var oc = E.oculta["s" + i]; if (!oc) n++;
        h += '<section class="bvi-s' + (oc ? " o" : "") + '"><h2>' + (oc ? "" : romano(n) + ". ") + esc(s.h) + '</h2><button type="button" class="q" data-q="' + i + '">' + esc(oc ? ui.mostrar : ui.ocultar) + "</button>" + s.b.map(function (b, j) {
          if (b.t === "texto") {
            var frs = b.pide ? frasesDe(b.pide, m) : null;
            return '<div class="bvi-ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="' + esc(s.h) + '" data-t="' + i + "." + j + '" data-pide="' + esc(ui.completarDe) + esc(b.pide || "texto") + '">' + esc(E.texto[i + "." + j] != null ? E.texto[i + "." + j] : b.x || "") + "</div>" + (frs ? '<details class="bvi-fr"><summary>' + esc(ui.frasesSum) + '</summary><div>' + frs.map(function (x) { return '<button type="button" data-fr="' + i + "." + j + '">' + esc(x) + "</button>"; }).join("") + "</div></details>" : "");
          }
          if (b.t === "fijo") return '<p class="fijo">' + (b.n ? "<b>" + esc(b.n) + "</b> " : "") + esc(b.x) + "</p>";
          if (b.t === "nota") return '<p class="nota">' + esc(b.x) + "</p>"; if (b.t === "salto") return "";
          if (b.t === "tabla") return '<div class="bvi-tb"><table>' + (b.cab ? "<thead><tr>" + b.cab.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead>" : "") + "<tbody>" + b.filas.map(function (f, x) { return "<tr" + (b.marca && b.marca[x] ? ' class="m"' : "") + ">" + f.map(function (c, z) { return "<td" + (b.tono && b.tono[x] && b.tono[x][z] ? ' style="background:#' + b.tono[x][z] + '!important"' : "") + ">" + (b.neg && b.neg.indexOf(z) >= 0 ? "<b>" + esc(c) + "</b>" : esc(c)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
          return '<div class="bvi-gr">' + GRAF[b.t](b).s + "</div>";
        }).join("") + "</section>";
      });
      if (!firmado) firmaH();
      if (!vistaPro) h += '<p class="nota" style="margin:34px 0 0;border-top:1px solid #DAE1EA;padding-top:8px">' + esc(m.pie) + "</p>";
      else h += '<p class="nota" style="margin:34px 0 0;border-top:1px solid #DAE1EA;padding-top:8px">' + esc(pie(m, true, E)) + "</p>";
      return h;
    }

    function pintaRibbons() {
      var box = el.querySelector("#bviRibbons"); if (!box) return;
      var P = pro(), fn = faltan(m, E).length, html = "";
      if (!P && modo === "pro") {
        html += '<div class="bvi-ribbon pro"><span>' + (directo ? esc(ui.ribDir) : ui.ribPro) + '</span></div>';
      } else if (!P && modo === "free") {
        html += '<div class="bvi-ribbon free"><span>' + ui.ribFree + '</span><button type="button" class="sm" data-modo="pro">' + esc(ui.verMiLogo) + '</button></div>';
      }
      if (fn > 0) {
        html += '<div class="bvi-ribbon falta"><span>' + esc(fn === 1 ? ui.falta1 : ui.faltaN(fn)) + '</span><div style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="sm p" data-a="autollenar">' + esc(directo ? ui.sugerirTodo : ui.autoBtn) + '</button><button type="button" class="sm" data-a="falta">' + esc(ui.irSig) + '</button></div></div>';
      }
      box.innerHTML = html;
    }

    /** El PDF gratis, tal como se va a descargar. Se hace una sola vez. */
    var libreB = null, nomLogo = "";
    async function pintaLibre() {
      var c = el.querySelector(".bvi-pdf");
      if (!c) return;
      if (c.dataset.ok) {
        if (c.querySelector("canvas")) { if (c.reajusta) c.reajusta(); return; }
        delete c.dataset.ok;
      }
      if (!el.classList.contains("libre") || c.clientWidth <= 0) return;
      c.dataset.ok = 1; c.innerHTML = '<p class="bvi-esp" role="status">' + esc(ui.prepPdf) + '</p>';
      var turno = c._t = (c._t || 0) + 1;
      try {
        var hecho = libreB || await libre(m, E);
        if (turno !== c._t) return;
        libreB = hecho;
        if (!el.classList.contains("libre") || c.clientWidth <= 0) { delete c.dataset.ok; return; }
        if (!global.BivecVisor || !global.BivecVisor.enLinea) await trae("/shared/bivec-visor.js?v=20261231v467");
        if (turno !== c._t || !el.classList.contains("libre") || c.clientWidth <= 0) { delete c.dataset.ok; return; }
        var np = await global.BivecVisor.enLinea(libreB, c);
        if (!np) { delete c.dataset.ok; return; }
        if (el.querySelector(".bvi-lupa")) return;
        var l = document.createElement("div"); l.className = "bvi-lupa"; l.innerHTML = '<button type="button" data-lupa="-1" aria-label="' + esc(ui.alejar) + '">−</button><button type="button" data-lupa="1" aria-label="' + esc(ui.ampliar) + '">+</button>';
        el.querySelector(".bvi-cuerpo").appendChild(l);
      }
      catch (e) { delete c.dataset.ok; c.innerHTML = '<p class="bvi-esp">' + esc(ui.noVista) + '</p>'; }
    }
    /** Franja del PDF gratis: dice si lleva firma y deja añadir los datos ahí mismo, sin obligar a nadie. */
    var datAbierto = false, conPersona = /^(persona|pessoa|person|personne) /i.test((m.ficha[0] || [""])[0]);
    function pintaDatos() {
      var c = el.querySelector(".bvi-dat"); if (!c) return; if (!directo || m.firma === false || pro()) { c.innerHTML = ""; c.hidden = true; return; }
      if (!datAbierto) { c.innerHTML = '<p>' + esc(E.firma && E.prof ? ui.conDat + E.prof : ui.sinDat) + '</p><button type="button" class="sm" data-a="datos">' + esc(E.firma && E.prof ? ui.camDat : ui.ponDat) + '</button>'; return; }
      var per = ficha(m, E)[0][1]; if (/^(an[oóô]nim[oae]?|anonymous|anonyme)$/i.test(per)) per = "";
      c.innerHTML = (conPersona ? '<label class="c">' + esc(ui.persona) + '<input type="text" data-per maxlength="80" value="' + esc(per) + '"></label>' : "")
        + '<label class="bvi-ck"><input type="checkbox" data-firma ' + (E.firma ? "checked" : "") + '><span>' + esc(ui.soyPro) + '</span></label>'
        + (E.firma ? '<label class="c">' + esc(ui.prof) + '<input type="text" data-e="prof" maxlength="90" value="' + esc(E.prof) + '" placeholder="' + esc(ui.profPh) + '"></label><label class="c">' + esc(regLbl(E.pais, pt)) + '<input type="text" data-e="registro" maxlength="60" value="' + esc(E.registro) + '"></label><label class="c">' + esc(ui.centro) + '<input type="text" data-e="centro" maxlength="90" value="' + esc(E.centro) + '"></label>' : "")
        + '<button type="button" class="p" data-a="datosok">' + esc(ui.listoDat) + '</button>';
    }
    /** Un dato cambió: el PDF gratis ya hecho no sirve y se vuelve a preparar. */
    function caduca() { libreB = null; delete el.querySelector(".bvi-pdf").dataset.ok; }
    function pintaHoja() { if (directo && !pro() && modo === "free") { pintaLibre(); return; } var c = el.querySelector(".bvi-hoja"); c.innerHTML = hoja(); pintaRibbons(); }
    function pintaLado() { el.querySelector(".bvi-lado").innerHTML = lado(); if (crop) wireCropCanvas(); pintaLogos(); }
    /** Lista de logos de la persona: en su cuenta si inició sesión, si no en este navegador. */
    async function pintaLogos() { var c = el.querySelector("#bviLogos"); if (!c) return; try { if (!global.BivecLogos) await trae("/shared/bivec-logos.js?v=20261231v467"); global.BivecLogos.pinta(c, { aviso: aviso, alUsar: function (u) { ponLogo(u); aviso(ui.logoPuesto); } }); } catch (e) { c.innerHTML = ""; } }
    /** En un dispositivo nuevo, el último logo guardado en la cuenta se pone solo. Si la persona lo quitó aquí, se respeta. */
    async function traeLogo() {
      try {
        if (E.logo || !localStorage.getItem("bivec:session") || localStorage.getItem("bivec:sin_logo")) return;
        if (!global.BivecLogos) await trae("/shared/bivec-logos.js?v=20261231v467");
        var L = await global.BivecLogos.lista(); if (!L.length || E.logo || !logoOk(L[0].data) || !act || act.el !== el) return;
        E.logo = L[0].data; localStorage.setItem("bivec:report_logo_dataurl", E.logo); if (!directo || pro() || modo === "pro") pintaTodo();
      } catch (e) {}
    }
    function ponLogo(u) { E.logo = u; try { localStorage.removeItem("bivec:sin_logo"); localStorage.setItem("bivec:report_logo_dataurl", u); } catch (x) {} modo = "pro"; crop = null; el.classList.remove("lado"); pintaTodo(); }
    function pintaTodo() { renderTop(); pintaDatos(); pintaLado(); pintaHoja(); }

    function abrirRecorte(dataUrl) {
      var img = new Image();
      img.onload = function () {
        crop = { src: dataUrl, img: img, ratio: "free", zoom: 1, dx: 0, dy: 0, stripBg: true };
        pintaLado();
      };
      img.onerror = function () { aviso(ui.logoErr, true); };
      img.src = dataUrl;
    }

    el.innerHTML = '<div class="bvi-top"></div><div class="bvi-cuerpo"><aside class="bvi-lado"></aside><div class="bvi-hojas"><div class="bvi-dat"></div><div class="bvi-pdf"></div><div id="bviRibbons"></div><article class="bvi-hoja"></article></div></div><p class="bvi-avi" role="status" aria-live="polite"></p>';
    document.body.appendChild(el); act = { el: el, ov: document.documentElement.style.overflow, foco: document.activeElement }; document.documentElement.style.overflow = "hidden"; history.pushState({ bviInforme: 1 }, "");
    /** Abre el pago y, cuando el plan queda activo, actualiza el informe sin perder lo escrito. */
    function paga() {
      mide("inf_pagar");
      guarda();
      try {
        localStorage.setItem(kb, JSON.stringify({ texto: E.texto, ficha: E.ficha, oculta: E.oculta, t: Date.now() }));
        guardaSnapshot(m, kb, E, pro());
        sessionStorage.setItem("bivec:pending_report_pass", JSON.stringify({ m: m, kb: kb, directo: directo ? 1 : 0, ts: Date.now() }));
      } catch (e) {}
      if (o.alPagar) o.alPagar();
      else if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        global.BivecPaywall.open({ trigger: isPt(m) ? "informe_pt" : "report_edit", preferredPlan: "report_pass", source: "informe_saved" });
      }
      var t0 = setInterval(function () { if (!act || act.el !== el) return clearInterval(t0); if (pro()) { clearInterval(t0); var e2 = estado(m); E.logo = E.logo || e2.logo; modo = "pro"; guardaSnapshot(m, kb, E, true); pintaTodo(); } }, 1500);
    }
    pintaTodo(); el.querySelector("[data-a=cerrar]").focus(); traeLogo();
    el.addEventListener("paste", function (e) { if (!e.target.closest(".bvi-ed")) return; e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.dataset && e.target.dataset.f != null) { e.preventDefault(); e.target.blur(); } });
    el.addEventListener("input", function (e) {
      var t = e.target, d = t.dataset;
      if (d.t || d.f != null) { var v = t.innerText.replace(/\u00A0/g, " ").replace(/\n{3,}/g, "\n\n"); if (!v.trim()) t.textContent = ""; if (d.t) E.texto[d.t] = v.trim() ? v : ""; else E.ficha[d.f] = v.trim(); pintaRibbons(); }
      else if (d.per != null) { E.ficha[0] = t.value.trim() || m.ficha[0][1]; caduca(); }
      else if (d.e) { E[d.e] = t.value.trim(); caduca(); if (d.e === "prof" && E.prof && !E.firma && !E.eligio) { E.firma = true; E.mudo = false; E.eligio = 1; el.querySelectorAll("[data-firma]").forEach(function (x) { x.checked = true; }); } if (d.e === "pais") { var rEl = el.querySelector("#bviReg"); if (rEl) rEl.textContent = regLbl(E.pais, pt); } if (!directo || pro() || modo === "pro") pintaHoja(); }
      guarda();
    });
    el.addEventListener("change", function (e) {
      if (e.target.dataset.firma != null) { E.firma = e.target.checked; E.mudo = !E.firma; E.eligio = 1; guarda(); caduca(); if (directo && !pro() && modo === "free") { pintaDatos(); var fp = el.querySelector(".bvi-dat [data-e=prof]"); if (fp && !fp.value) fp.focus(); } else pintaHoja(); }
      if (e.target.dataset.qr != null) { E.qr = e.target.checked; guarda(); pintaHoja(); }
      if (e.target.dataset.logo != null && e.target.files[0]) {
        var f = e.target.files[0]; nomLogo = String(f.name || "").replace(/\.[^.]+$/, ""); if (f.size > 4e6) return aviso(ui.logoBig, true);
        var r = new FileReader(); r.onload = function () { abrirRecorte(r.result); }; r.readAsDataURL(f);
      }
    });
    el.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.lupa) { var cz = el.querySelector(".bvi-pdf"); if (cz.zoom) cz.zoom(+b.dataset.lupa); return; }
      if (b.dataset.modo) { modo = b.dataset.modo; if (modo === "pro") mide("inf_edita"); pintaTodo(); return; }
      if (b.dataset.crat && crop) { crop.ratio = b.dataset.crat; pintaLado(); return; }
      if (b.dataset.q) { var k = "s" + b.dataset.q; if (E.oculta[k]) delete E.oculta[k]; else E.oculta[k] = 1; guarda(); var s = el.querySelector(".bvi-hojas"), y = s.scrollTop; pintaHoja(); s.scrollTop = y; return; }
      if (b.dataset.fr) { var kf = b.dataset.fr, ed = el.querySelector('[data-t="' + kf + '"]'), va = ed.innerText.replace(/\u00A0/g, " ").trim(); if (va.indexOf(b.textContent) < 0) { E.texto[kf] = va ? va + " " + b.textContent : b.textContent; ed.textContent = E.texto[kf]; guarda(); pintaRibbons(); } b.disabled = true; return; }
      var a = b.dataset.a;
      if (a === "recortar" && E.logo) { abrirRecorte(E.logo); return; }
      if (a === "cropno") { crop = null; pintaLado(); return; }
      if (a === "cropok" && crop) {
        var outUrl = dibujaCrop(true);
        if (outUrl) {
          var enC = null, fallo = ""; try { if (!global.BivecLogos) await trae("/shared/bivec-logos.js?v=20261231v467"); enC = await global.BivecLogos.guarda(outUrl, nomLogo); } catch (x) { fallo = x.message; }
          ponLogo(outUrl); aviso(fallo ? ui.logoGuardErr + fallo : enC ? ui.logoGuardCta : ui.logoGuardNav, !!fallo);
        }
        return;
      }
      if (a === "sinlogo") { E.logo = ""; crop = null; try { localStorage.setItem("bivec:sin_logo", "1"); localStorage.removeItem("bivec:report_logo_dataurl"); } catch (x) {} pintaTodo(); return; }
      if (a === "autollenar") {
        var filled = 0;
        m.secciones.forEach(function (sec, si) {
          if (E.oculta["s" + si]) return;
          sec.b.forEach(function (bl, bi) {
            if (bl.t !== "texto" || !bl.pide) return;
            var key = si + "." + bi;
            var cur = (E.texto[key] != null ? E.texto[key] : bl.x || "").trim();
            if (!cur) {
              var sugList = frasesDe(bl.pide, m);
              var propias = directo && m.sug && m.sug[claveSug(bl.pide)]; if (propias && propias.length) { E.texto[key] = propias.join(bl.lista ? "\n" : " "); filled++; }
              else if (sugList && sugList[0]) { E.texto[key] = sugList[0]; filled++; }
            }
          });
        });
        guarda(); pintaHoja(); pintaLado();
        aviso(filled ? ui.draftOk(filled) : ui.draftFull);
        return;
      }
      if (a === "copiaria") {
        var promptTxt = textoPromptIA(m, E);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(promptTxt);
          aviso(ui.iaOk);
        } catch (x) { aviso(ui.iaErr, true); }
        return;
      }
      if (a === "guardar") { guarda(); try { localStorage.setItem(kb, JSON.stringify({ texto: E.texto, ficha: E.ficha, oculta: E.oculta, t: Date.now() })); guardaSnapshot(m, kb, E, pro()); aviso(ui.guard30); } catch (x) { aviso(ui.noGuard, true); } return; }
      if (a === "libre") { mide("inf_gratis"); b.disabled = true; try { libreB = libreB || await libre(m, E); await baja(libreB, m.archivo + ".pdf", 1); } catch (x) { aviso(x.message || ui.errGen, true); } b.disabled = false; return; }
      if (a === "datos") { datAbierto = true; pintaDatos(); var d1 = el.querySelector(".bvi-dat input"); if (d1) d1.focus(); return; }
      if (a === "datosok") { if (E.firma && !E.prof) { aviso(ui.proAviso, true); var d2 = el.querySelector(".bvi-dat [data-e=prof]"); if (d2) d2.focus(); return; } datAbierto = false; guarda(); pintaDatos(); caduca(); pintaHoja(); return; }
      if (a === "firmar") { E.firma = true; E.mudo = false; E.eligio = 1; guarda(); caduca(); pintaTodo(); el.classList.add("lado"); var d3 = el.querySelector(".bvi-lado [data-e=prof]"); if (d3) d3.focus(); return; }
      if (a === "cerrar") return cierra();
      if (a === "lado") return el.classList.toggle("lado");
      if (a === "falta") { el.classList.remove("lado"); var f = el.querySelector('[data-t="' + faltan(m, E)[0] + '"]'); if (f) { f.scrollIntoView({ block: "center" }); f.focus(); } return; }
      if (a === "pagar" || (a === "word" && !pro() && !o.wordLibre)) return paga();
      if (a === "word" || a === "pdf" || a === "muestra") {
        var tt = b.textContent; b.disabled = true; b.textContent = ui.prep;
        try {
          if (pro()) {
            try { localStorage.setItem(kb, JSON.stringify({ texto: E.texto, ficha: E.ficha, oculta: E.oculta, t: Date.now() })); } catch (eS) {}
            guardaSnapshot(m, kb, E, true);
          }
          if (a === "word") { await baja(await word(m, E, pro()), m.archivo + ".docx"); aviso(ui.wordOk); }
          else if (await verPdf(m, E, pro(), paga, a === "muestra")) aviso(ui.pdfOk);
        } catch (x) { aviso(x.message || ui.errGen, true); }
        b.disabled = false; b.textContent = tt;
      }
    });
  }

  /** El PDF gratis: con marca BIVEC y solo lo que el test ya sabe, sin textos por completar. */
  async function libre(m, E0) { var E = decideFirma(m, estado(m)); if (E0) ["prof", "registro", "pais", "centro", "firma", "mudo", "ficha"].forEach(function (k) { E[k] = E0[k]; }); E.logo = ""; E.firma = E.firma && !!E.prof; E.sal = cryptoSal(); return (await pdfDoc(m, E, false)).output("blob"); }

  /** El PDF se ve completo antes de bajarlo. Sin plan se puede comparar con la versión de pago, marcada como muestra. */
  async function verPdf(m, E, pro, paga, conLogo) {
    var ui = L(isPt(m));
    var libre = (await pdfDoc(m, E, pro)).output("blob"); if (!global.BivecVisor) { try { await trae("/shared/bivec-visor.js?v=20261231v467"); } catch (e) { return baja(libre, m.archivo + ".pdf"); } }
    var con = function () { return pdfDoc(m, E, true, null, true).then(function (d) { return d.output("blob"); }); };
    var P = global.BivecVisor.pdf(libre, m.archivo + ".pdf", { titulo: m.corto, versiones: pro || !paga ? null : [{ t: ui.verGratis }, { t: E.logo ? ui.verLogo : ui.verSinMarca, muestra: 1, blob: con, boton: ui.verPlanes, alTocar: paga }] });
    if (conLogo) { var v = document.querySelector('.bvz [data-ver="1"]'); if (v) v.click(); }
    return P;
  }

  /** Hoja de perfil directa, sin pasar por la edición. Devuelve true si se descargó. */
  async function pdf(m, o) { o = o || {}; var E = decideFirma(m, estado(m)); E.firma = E.firma && !!E.prof; if (!E.sal) E.sal = cryptoSal(); if (o.guardar === false) { E.sinSello = 1; return pdfDoc(m, E, !!o.pro); } return verPdf(m, E, !!o.pro, o.alPagar); }

  /** Código y enlace para comprobar los puntajes, los mismos que lleva el QR del PDF. */
  async function comprobar(m) { var E = estado(m); E.sal = cryptoSal(); E.qr = true; var S = await sello(m, E); return S ? { codigo: S.codigo, url: S.url } : null; }
  /** Excel del informe: resultado, respuestas y cómo comprobarlo. Igual en todos los tests e idiomas. */
  async function excel(m) {
    var ui = L(isPt(m)); if (!global.XLSX) await trae("/shared/vendor/xlsx-0.20.3.full.min.js?v=20261227v293");
    // Los números van como números (con coma o punto según el idioma) para poder sumarlos; textos que empiezan por signo de fórmula se neutralizan.
    var X = global.XLSX, cel = function (v) { var s = v == null ? "" : String(v).trim(); if (/^-?\d{1,6}([.,]\d+)?$/.test(s) && !/^0\d/.test(s)) return Number(s.replace(",", ".")); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
    var hoja = function (F) { var w = X.utils.aoa_to_sheet(F.map(function (f) { return f.map(cel); })), an = []; F.forEach(function (f) { if (f.length > 1) f.forEach(function (c, i) { an[i] = Math.max(an[i] || 10, Math.min(60, String(c == null ? "" : c).length + 2)); }); }); w["!cols"] = an.map(function (n) { return { wch: n }; }); return w; };
    var A = [[m.titulo], [m.sub], []].concat(ficha(m, estado(m)).filter(function (f) { return f[1]; })), B = [];
    m.secciones.forEach(function (s) { s.b.forEach(function (b) {
      var T = s.anexo ? B : A;
      if (b.t === "tabla") { if (T.length) T.push([]); T.push([s.h]); if (b.cab) T.push(b.cab); b.filas.forEach(function (f) { T.push(f); }); }
      else if (GRAF[b.t] && b.filas && b.filas.some(function (f) { return f && f.n != null && f.v != null; })) { T.push([], [ui.xEsc, ui.xPun, ui.xMax, ui.xRes]); b.filas.forEach(function (f) { T.push([f.n, typeof f.v === "number" ? Math.round(f.v * 100) / 100 : f.v, f.max == null ? "" : f.max, f.txt == null ? "" : f.txt]); }); }
    }); });
    if (m.respuestas) B = m.respuestas; // pregunta por pregunta, cuando el test lo envía
    var c = await comprobar(m), l = X.utils.book_new(), H = hoja(c ? [[ui.xCod, c.codigo], [ui.xEnl, c.url], [], [ui.xTxt]] : [[ui.xSin]]); if (c) H.B2.l = { Target: c.url };
    X.utils.book_append_sheet(l, hoja(A), ui.xHoja); if (B.length) X.utils.book_append_sheet(l, hoja(B), ui.xResp); X.utils.book_append_sheet(l, H, ui.xComp);
    try { global.BivecOps.trackOnce("excel_baja"); } catch (e) {}
    return baja(new Blob([X.write(l, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), m.archivo + ".xlsx", 1);
  }

  /** PDF de muestra, con marca de agua, para ver un documento de pago antes de comprarlo. */
  async function muestraPdf(m) { var E = estado(m); E.sinSello = 1; E.firma = false; return (await pdfDoc(m, E, true, null, true)).output("blob"); }

  /** Word en bytes, para los paquetes .zip de un grupo. o: { pro, firma } */
  async function bytesWord(m, o) { o = o || {}; var E = estado(m); E.sinSello = 1; if (o.firma === false) E.firma = false; return new Uint8Array(await (await word(m, E, !!o.pro)).arrayBuffer()); }
  /** Dibuja el informe dentro de un PDF ya abierto (los que unen dos tests). La cabecera la pone quien lo abre. */
  async function pdfDentro(doc, m, o) { var E = estado(m); E.firma = !!(o && o.firma) && !!E.prof; return pdfDoc(m, E, false, doc); }

  function archivo(pre, quien) { return pre + "_" + (String(quien || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "Anonimo"); }

  // ---------- los modelos: qué lleva el informe de cada test ----------
  var SEXO = { M: "Hombre", F: "Mujer", O: "Otro" };
  var T = function (pide, x, lista) { return { t: "texto", pide: pide, x: x || "", lista: lista ? 1 : 0 }; };
  /** Datos de identificación comunes: quien lee necesita saber a quién, quién, cuándo y con qué. */
  function comun(d, extra) { return [["Persona evaluada", d.nombre && !/^an[oó]nimo$/i.test(d.nombre) ? d.nombre : "Anónimo"], ["Documento o código", d.codigo || ""], ["Edad", d.edad ? d.edad + " años" : ""], ["Sexo", SEXO[d.sexo] || ""]].concat(extra || [["Estudios / ocupación", ""]], [["Solicitado por", ""], ["Fecha de evaluación", d.fecha || ""], ["Ámbito", d.ambito || ""]]); }
  var LIMITE = "Los resultados corresponden al momento de la aplicación. Un cuestionario aporta información, pero por sí solo no basta para diagnosticar ni para tomar una decisión sobre una persona: se interpreta junto con la entrevista, la observación y la historia.";
  var CONF = "Documento confidencial. Se entrega a la persona evaluada o a quien ella autorice, y no debe usarse para un fin distinto del que motivó la evaluación.";

  /** Línea de ayuda del país, con su horario, cuando el resultado lo pide. */
  function ayuda(pais) { try { var h = global.BivecCrisis.resolve(pais || "INT", new Date()); return h.text + (h.details ? ". " + h.details : ""); } catch (e) { return "Directorio internacional gratuito: findahelpline.com. En peligro inmediato, llamar a emergencias."; } }

  /** Tres preguntas de entrevista, según los factores que más se alejan del promedio. */
  function entrevista(D) {
    var P = { N: ["Manejo de la presión", "Cuéntame de un momento de mucha carga o de un error urgente. ¿Qué hiciste y cómo terminó?"], E: ["Trato e iniciativa", "Describe una vez en que tuviste que defender una idea ante un cliente o un jefe. ¿Qué pasó?"], O: ["Adaptación al cambio", "Cuéntame de un cambio grande en tu forma de trabajar. ¿Cómo lo asumiste?"], A: ["Trabajo en equipo", "Describe un desacuerdo con un compañero. ¿Cómo lo resolvieron?"], C: ["Organización y metas", "Cuéntame de una meta exigente con pocos recursos. ¿Qué hiciste paso a paso y qué lograste?"] };
    return D.slice().sort(function (a, b) { return Math.abs(b.t - 50) - Math.abs(a.t - 50); }).slice(0, 3).map(function (x) { return [P[x.code][0], P[x.code][1], ""]; });
  }

  /** Big Five: { res, nombre, evaluador, centro, fecha, dur, ambito, edad, sexo, logo, pais } */
  function bf(d) {
    var r = d.res, D = r.domains, fuera = D.filter(function (x) { return x.band !== "Promedio"; }), dec = function (v) { return num(v, 1); };
    var ok = function (c) { return c ? "Conforme" : "Revisar"; }, sel = /selecci|labor|organiz|empres/i.test(d.ambito || ""), edu = /educa|escol|docen/i.test(d.ambito || "");
    var topNames = fuera.slice(0, 3).map(function (x) { return x.name + " (" + x.band.toLowerCase() + ", T " + dec(x.t) + ")"; }).join(", ");
    var sug = {
      motivo: sel ? ["Evaluación psicolaboral orientada a contrastar el perfil conductual con las exigencias del puesto.", "Aplicación solicitada como insumo complementario en proceso de selección o desarrollo interno."] : edu ? ["Evaluación de rasgos de personalidad orientada a fortalecer hábitos de estudio y acompañamiento estudiantil.", "Aplicación solicitada por el equipo de orientación educativa como línea base."] : ["Evaluación de personalidad solicitada como punto de partida para acompañamiento clínico y autoconocimiento.", "Aplicación orientada a identificar recursos personales y áreas de manejo emocional."],
      conclu: [
        fuera.length ? ("El perfil destaca variaciones significativas en " + topNames + ", que conviene contrastar con ejemplos concretos de la entrevista.") : "El perfil muestra equilibrio normativo en los cinco factores (rango T 45 a 55), sin polarizaciones marcadas.",
        r.valid ? "Los indicadores de consistencia y tiempo respaldan la validez interpretativa del protocolo." : "Algunos indicadores de validez solicitan cautela interpretativa y contraste directo en entrevista."
      ],
      rec: sel ? ["Explorar mediante preguntas STAR situaciones reales vinculadas a los rasgos destacados.", "Integrar este perfil con entrevista por competencias y referencias antes de tomar una decisión."] : ["Realizar sesión de devolución destacando primero los recursos personales observados.", "Acompañar la interpretación con metas concretas y seguimiento en 30 a 90 días."]
    };
    return { test: "bf", corto: "Informe de personalidad Big Five", titulo: "Informe de evaluación de la personalidad", sub: "Cinco grandes factores y 30 facetas (BF-ES, IPIP-NEO-120)", cabeza: "BIVEC Open Lab · Test Big Five (BF-ES)", pie: "BIVEC Open Lab · somosbivec.com · BF-ES v1.3.0 (IPIP-NEO-120) · DOI 10.5281/zenodo.25072172", archivo: archivo("Informe_Personalidad", d.nombre), evaluador: d.evaluador, centro: d.centro, logo: d.logo, pais: d.pais, sug: sug,
      ficha: sel ? comun(d, [["Puesto", ""], ["Empresa o área", ""]]) : comun(d), secciones: [
        { h: "Motivo de la evaluación", b: [T(sel ? "proceso, puesto y qué decisión debe apoyar este informe" : "quién pide la evaluación, para qué y qué pregunta debe responder")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó el Test de Personalidad Big Five en español (BF-ES, 120 ítems, IPIP-NEO-120), que describe cinco factores y 30 facetas de la personalidad. Los puntajes se expresan en escala T (media 50, desviación 10) según la referencia " + r.normLabel + "." }, T("otras técnicas usadas: entrevista, observación, otras pruebas")] },
        { h: "Observación y validez del protocolo", b: [T("actitud, comprensión de las instrucciones y condiciones de la aplicación"), { t: "tabla", cab: ["Indicador", "Valor", "Criterio", "Estado"], an: [40, 18, 24, 18], filas: [["Preguntas sin responder", "0 de 120", "10 o menos", "Conforme"], ["Respuestas iguales seguidas", String(r.maxRun), "Menos de 12", ok(r.maxRun < 12)], ["Variabilidad de respuesta (IRV)", num(r.irv, 2), "0,45 a 1,95", ok(r.irv >= .45 && r.irv <= 1.95)], ["Consistencia interna de la persona", num(r.rPers, 2), "0,30 o más", ok(r.rPers >= .3)], ["Tiempo de respuesta", d.dur || "No registrado", "3 minutos o más", ok(!r.speeding)]] }] },
        { h: "Resultados: perfil de los cinco factores", junto: 120, b: [{ t: "perfil", alt: "Perfil de los cinco factores", min: 20, max: 80, centro: 50, banda: [45, 55], marcas: [30, 40, 50, 60, 70], filas: D.map(function (x) { return { n: x.name + " (" + x.code + ")", izq: x.poleLo, der: x.poleHi, v: x.t, txt: "T " + dec(x.t) + " · " + x.band }; }) }, { t: "nota", x: "La franja sombreada es el rango promedio (T 45 a 55)." }, { t: "tabla", cab: ["Factor", "Puntaje directo", "Intervalo 95 %", "T", "Nivel"], an: [36, 17, 18, 11, 18], filas: D.map(function (x) { return [x.name + " (" + x.code + ")", String(x.pd), num(x.icLow, 0) + " a " + num(x.icHigh, 0), dec(x.t), x.band]; }), marca: D.map(function (x) { return x.band !== "Promedio"; }), neg: [0] }] },
        { h: "Interpretación", b: D.map(function (x) { return T("", x.name + " (" + x.band.toLowerCase() + ", T " + dec(x.t) + "). " + String(x.desc).replace(/\*/g, "")); }).concat([T("", r.combined)]) },
        sel ? { h: "Relación con el puesto", b: [T("qué exige el puesto y cómo se relaciona con este perfil"), { t: "tabla", cab: ["Tema", "Pregunta para la entrevista", "Evidencia recogida"], an: [22, 48, 30], neg: [0], filas: entrevista(D) }, { t: "nota", x: "Preguntas según los factores que más se apartan del promedio. Pide una situación real, qué hizo la persona y qué resultado obtuvo (método STAR)." }] } : null,
        { h: "Conclusiones", b: [T("respuesta a la pregunta que motivó la evaluación", (fuera.length ? "Los rasgos que más se apartan del promedio son: " + fuera.map(function (x) { return x.name + " (" + x.band.toLowerCase() + ")"; }).join(", ") + "." : "Los cinco factores se ubican en el rango promedio.") + (r.valid ? " El protocolo es consistente y puede interpretarse." : " Algunos indicadores de validez piden cautela al interpretar."))] },
        { h: "Recomendaciones", b: [T("qué conviene hacer a partir de estos resultados", sel ? "Contrastar el perfil con una entrevista por competencias y con las exigencias reales del puesto.\nNo usar este resultado como único criterio para aceptar o descartar a una persona.\nEntregar a la persona una devolución clara de sus resultados." : edu ? "Conversar los resultados con la persona y relacionarlos con sus hábitos de estudio e intereses.\nCompletar con una evaluación de intereses vocacionales si está por elegir una carrera." : "Conversar los resultados con la persona y contrastarlos con su historia y su situación actual.\nProfundizar en la entrevista los rasgos que se apartan del promedio.", 1)] },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: LIMITE }, { t: "fijo", x: CONF }] },
        { anexo: 1, h: "Anexo: puntajes de las 30 facetas", b: [{ t: "tabla", cab: ["Faceta", "Puntaje (4 a 20)", "T", "Nivel"], an: [46, 20, 14, 20], filas: [].concat.apply([], D.map(function (x) { return x.facets.map(function (f) { return [f.code + " " + f.name.replace(/\*$/, ""), String(f.pd), dec(f.t), f.band]; }); })), marca: [].concat.apply([], D.map(function (x) { return x.facets.map(function (f) { return f.band !== "Promedio"; }); })) }, { t: "nota", x: "Las filas resaltadas se apartan del rango promedio." }] }
      ].filter(Boolean) };
  }

  var V = "BFE3CF", A = "FBE3A1", N = "F7C08A", R = "F2A7A0";
  /** PHQ-9 / GAD-7: { res, preguntas, respuestas, opciones, ... } */
  function phq(d) {
    var r = d.res, F = [], es8 = r.phq9 == null && r.phq8 != null, v = es8 ? r.phq8 : r.phq9, hay = v != null, item9 = d.respuestas && Number(d.respuestas.PHQ9 || 0);
    if (hay) F.push({ n: (es8 ? "PHQ-8" : "PHQ-9") + ". Síntomas depresivos", v: v, max: es8 ? 24 : 27, txt: num(v, v % 1 ? 1 : 0) + " de " + (es8 ? 24 : 27) + " · " + (es8 ? r.phq8_band : r.phq9_band), corte: 10, tramos: [[5, V], [10, A], [15, N], [es8 ? 24 : 27, R]], sub: "Punto de corte orientativo: 10" });
    if (r.gad7 != null) F.push({ n: "GAD-7. Síntomas de ansiedad", v: r.gad7, max: 21, txt: num(r.gad7, r.gad7 % 1 ? 1 : 0) + " de 21 · " + r.gad7_band, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Punto de corte orientativo: 10" });
    if (r.ads16 != null) F.push({ n: "PHQ-ADS. Malestar combinado", v: r.ads16, max: 48, txt: num(r.ads16, r.ads16 % 1 ? 1 : 0) + " de 48 · " + r.ads16_band, corte: 20, tramos: [[10, V], [20, A], [30, N], [48, R]], sub: "Punto de corte orientativo: 20" });
    if (r.ads16 == null && r.ads15 != null) F.push({ n: "PHQ-ADS-15. Malestar combinado", v: r.ads15, max: 45, txt: num(r.ads15, r.ads15 % 1 ? 1 : 0) + " de 45 · " + r.ads15_band, corte: 20, tramos: [[10, V], [20, A], [30, N], [45, R]], sub: "Punto de corte orientativo: 20" });
    var alto = (hay && v >= 10) || (r.gad7 != null && r.gad7 >= 10), que = (hay ? (es8 ? "PHQ-8" : "PHQ-9") : "") + (hay && r.gad7 != null ? " y " : "") + (r.gad7 != null ? "GAD-7" : "");
    var rec = (item9 > 0 ? ["Valorar de forma directa el riesgo suicida en esta misma atención y dejar por escrito las medidas de seguridad y la red de apoyo."] : []).concat(alto || item9 > 0 ? ["Completar con una entrevista clínica diagnóstica (criterios CIE-11 o DSM-5-TR).", "Explorar duración, impacto en la vida diaria, antecedentes de episodios de hipomanía o manía, consumo de sustancias y causas médicas.", "Repetir la escala en 2 a 4 semanas para comparar."] : ["Mantener el seguimiento habitual y repetir la escala si aparecen cambios."]);
    var sug = {
      motivo: ["Tamizaje emocional inicial solicitado para valorar frecuencia de síntomas en las últimas dos semanas.", "Seguimiento clínico periódico para monitorear evolución sintomática."],
      conclu: (item9 > 0 ? ["La presencia de respuesta positiva en el ítem 9 exige valoración clínica directa de seguridad y plan de apoyo inmediato."] : []).concat(alto ? ["El tamizaje supera el punto de corte orientativo (10), justificando una entrevista clínica estructurada sin constituir diagnóstico por sí solo."] : ["El tamizaje actual se ubica por debajo del punto de corte clínico (10), indicando baja frecuencia sintomática en las últimas dos semanas."]),
      rec: rec
    };
    return { test: "phq", corto: "Informe " + que, titulo: "Informe de tamizaje de " + (hay && r.gad7 != null ? "depresión y ansiedad" : hay ? "depresión" : "ansiedad"), sub: que + ". Síntomas de las últimas dos semanas", cabeza: "BIVEC Open Lab · " + que, pie: "BIVEC Open Lab · somosbivec.com/phq-gad · Evaluación inicial, no diagnóstica", archivo: archivo("Informe_" + que.replace(/ y /, "_").replace(/-/g, ""), d.nombre), evaluador: d.evaluador, centro: d.centro, logo: d.logo, pais: d.pais, sug: sug,
      ficha: comun(d), secciones: [
        { h: "Motivo de la evaluación", b: [T("motivo de consulta y quién solicita la evaluación")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó " + (hay ? "el " + (es8 ? "PHQ-8 (8 ítems)" : "PHQ-9 (9 ítems)") : "") + (hay && r.gad7 != null ? " y " : "") + (r.gad7 != null ? "el GAD-7 (7 ítems)" : "") + ", en español. " + (hay && r.gad7 != null ? "Preguntan" : "Pregunta") + " con qué frecuencia hubo síntomas en las últimas dos semanas, de 0 (ningún día) a 3 (casi todos los días)." }, T("otras técnicas usadas: entrevista clínica, observación, otras escalas")] },
        { h: "Observación de la persona", b: [T("presentación, estado de ánimo, colaboración y orientación durante la entrevista")] },
        { h: "Resultados", junto: 70, b: [{ t: "niveles", alt: "Puntajes de las escalas", filas: F }, { t: "nota", x: "Verde: mínimo. Amarillo: leve. Naranja: moderado. Rojo: moderado alto o grave. La línea punteada marca el punto de corte." }].concat(d.respuestas && d.respuestas.PHQ9 != null && !es8 && hay ? [{ t: "fijo", n: "Ítem 9 (ideas de muerte o de hacerse daño):", x: (d.opciones[item9] || "") + " (" + item9 + " de 3)." + (item9 > 0 ? " Requiere valoración directa." : "") }] : []) },
        { h: "Impresión y análisis", b: [T("integración de los puntajes con la entrevista y la historia", (alto ? "Al menos un puntaje alcanza el punto de corte orientativo (10), lo que indica síntomas frecuentes en las últimas dos semanas y justifica una valoración clínica completa." : "Los puntajes están por debajo del punto de corte orientativo.") + (item9 > 0 ? " La respuesta al ítem 9 requiere una valoración clínica directa, sea cual sea el puntaje total." : ""))] },
        { h: "Conclusiones", b: [T("conclusión clínica y, si corresponde, impresión diagnóstica")] },
        { h: "Recomendaciones y seguimiento", b: [T("plan, derivación y fecha de control", rec.join("\n"), 1)].concat(item9 > 0 ? [{ t: "fijo", n: "Ayuda inmediata:", x: ayuda(d.pais) }] : []) },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "PHQ-9 y GAD-7 son escalas de tamizaje: orientan sobre la frecuencia de los síntomas y no reemplazan un diagnóstico. " + LIMITE }, { t: "fijo", x: CONF }] },
        { anexo: 1, h: "Anexo: respuestas", b: [{ t: "tabla", cab: ["Ítem", "Síntoma", "Respuesta", "Puntos"], an: [11, 52, 25, 12], filas: d.preguntas.map(function (q) { var x = d.respuestas[q.code]; return [q.code, q.text, x == null ? "Sin respuesta" : d.opciones[x], x == null ? "—" : String(x)]; }), marca: d.preguntas.map(function (q) { return q.code === "PHQ9" && item9 > 0; }) }, { t: "nota", x: "PHQ-9 y GAD-7: desarrollados por R. L. Spitzer, J. B. W. Williams, K. Kroenke y colaboradores, con apoyo de Pfizer Inc. No requieren permiso para reproducirse, traducirse, mostrarse o distribuirse." }] }
      ] };
  }

  /** CBI-19: { res:{PB,WB,CB}, publico, ayuda, jdr:[[factor,puntaje,lectura]] , ... } */
  function cbi(d) {
    var r = d.res, B = [[50, V], [75, A], [100, R]], S = [["PB", "Desgaste personal", "Cansancio físico y emocional en general", 6], ["WB", "Desgaste por el trabajo", "Cansancio que la persona atribuye a su trabajo", 7], ["CB", "Desgaste por atender a personas", "Relacionado con " + (d.publico || "clientes o usuarios"), 6]].filter(function (x) { return !(r[x[0]].omitted); });
    var alto = S.filter(function (x) { return r[x[0]].score != null && r[x[0]].score >= 50; }), nom = function (L) { return L.map(function (x) { return x[1].toLowerCase(); }).join(" y "); };
    var rec = (r.alertPB75 ? ["Ofrecer una valoración voluntaria del estado de ánimo y la ansiedad."] : []).concat(alto.length ? ["Revisar con la persona y la jefatura la carga, los horarios, las pausas y el apoyo disponible. Conviene empezar por cambios en el trabajo antes que pedir a la persona que aguante más.", "Acordar medidas concretas, con responsable y fecha.", "Repetir la evaluación en 3 a 6 meses."] : ["Mantener las condiciones que hoy protegen a la persona.", "Repetir la evaluación una vez al año o si cambia la carga de trabajo."]);
    var sug = {
      motivo: ["Evaluación preventiva de desgaste ocupacional (burnout) en el puesto actual.", "Valoración solicitada ante indicadores de fatiga laboral o sobrecarga percibida."],
      conclu: alto.length ? ["Se identifica desgaste en nivel de atención (" + nom(alto) + "), prioritario de abordar mediante ajustes organizacionales y descanso efectivo."] : ["Los niveles de desgaste ocupacional se encuentran en rango bajo en todas las escalas evaluadas."],
      rec: rec
    };
    return { test: "cbi", corto: "Informe de burnout CBI-19", titulo: "Informe de desgaste ocupacional (burnout)", sub: "Copenhagen Burnout Inventory, versión en español (CBI-19)", cabeza: "BIVEC Open Lab · Test de burnout CBI-19", pie: "BIVEC Open Lab · somosbivec.com/burnout-laboral · Manual BIVEC-MT-04 v2.0", archivo: archivo("Informe_Burnout_CBI19", d.nombre), evaluador: d.evaluador, centro: d.centro, logo: d.logo, pais: d.pais, sug: sug,
      ficha: comun(d, [["Puesto o área", d.area || ""], ["Antigüedad", d.antiguedad || ""]]).filter(function (f) { return f[0] !== "Sexo" || f[1]; }), secciones: [
        { h: "Motivo de la evaluación", b: [T("quién la solicita y qué situación laboral la motiva")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó el Copenhagen Burnout Inventory en español (CBI-19; Kristensen et al., 2005; Molinero Ruiz et al., 2013). Cada escala va de 0 a 100 y se interpreta por separado: no hay un puntaje total." }, T("otras fuentes: entrevista, observación del puesto, registros")] },
        { h: "Resultados", junto: 90, b: (r.qualityFlags && r.qualityFlags.length ? [{ t: "fijo", n: "Aviso de validez:", x: r.qualityFlags.join(". ") + ". Conviene interpretar con cautela o repetir la aplicación." }] : []).concat([{ t: "niveles", alt: "Puntaje de cada escala de 0 a 100", filas: S.map(function (x) { var y = r[x[0]]; return { n: x[1], v: y.score, max: 100, txt: y.score == null ? "No se puede calcular" : num(y.score, 1) + " · " + y.band.lbl.replace(/\s*\(.*\)/, ""), corte: 50, tramos: B, sub: x[2] }; }) }, { t: "nota", x: "Menos de 50: bajo. De 50 a 74: moderado. Desde 75: alto. La línea punteada marca el punto desde el que conviene actuar." }, r.PB.answered == null ? { t: "tabla", cab: ["Escala", "Puntaje (0 a 100)", "Nivel"], an: [48, 24, 28], filas: S.map(function (x) { var y = r[x[0]]; return [x[1], y.score == null ? "—" : num(y.score, 1), y.band.lbl]; }), marca: S.map(function (x) { return r[x[0]].score >= 50; }), neg: [0] } : { t: "tabla", cab: ["Escala", "Respuestas válidas", "Puntaje (0 a 100)", "Nivel"], an: [40, 19, 19, 22], filas: S.map(function (x) { var y = r[x[0]]; return [x[1], y.answered + " de " + x[3], y.score == null ? "—" : num(y.score, 1), y.band.lbl]; }), marca: S.map(function (x) { return r[x[0]].score >= 50; }), neg: [0] }], d.jdr && d.jdr.length ? [{ t: "tabla", cab: ["Factor del trabajo", "Puntaje", "Lectura"], an: [50, 16, 34], filas: d.jdr }] : []) },
        { h: "Análisis", b: [T("relación entre los puntajes y las condiciones de trabajo", alto.length ? "Se observa un nivel de atención en " + nom(alto) + "." : "Las escalas que se pudieron calcular están en nivel bajo.")] },
        { h: "Conclusiones", b: [T("conclusión sobre el desgaste y su relación con el trabajo")] },
        { h: "Recomendaciones y seguimiento", b: [T("medidas acordadas, responsables y fechas", rec.join("\n"), 1)].concat(r.alertPB75 ? [{ t: "fijo", n: "Ayuda disponible:", x: ayuda(d.pais) }] : [], [{ t: "nota", x: "Para comparar con otra aplicación: a una persona se le considera un cambio real desde 16,3 puntos en desgaste personal y 19,5 en desgaste por el trabajo; en un equipo, desde 5 puntos." }]) },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "El burnout es un fenómeno ocupacional (CIE-11, QD85) y no un diagnóstico psiquiátrico. Este informe no reemplaza la evaluación de riesgo psicosocial que exija la ley de cada país. " + LIMITE }, { t: "fijo", x: "Documento confidencial. A la empresa solo debe llegar la información que la persona autorice o que la norma permita; los resultados no deben usarse para sancionar." }, { t: "nota", x: "Referencias: Kristensen et al. (2005), Work & Stress. Molinero Ruiz et al. (2013), Revista Española de Salud Pública. Borritz et al. (2006). Creedy et al. (2017)." }] }
      ] };
  }

  /** Vocacional: { areas:[{code,name_es,score}], codigo, plano, carreras:[{n, af, uni, tec}], triaje, fuente, paisLbl, ... } */
  function voc(d) {
    var Q = { R: "Práctico, técnico, manual, trabajo con objetos", I: "Analítico, científico, resolución de problemas", A: "Creativo, expresivo, diseño e innovación", S: "Servicio, enseñanza, salud y acompañamiento", E: "Liderazgo, negociación, ventas y dirección", C: "Organizado, metódico, datos y procesos" }, L = d.areas, top = L.slice(0, 3), niv = function (v) { return v >= 15 ? "Muy alto" : v >= 11 ? "Alto" : v >= 6 ? "Moderado" : "Bajo"; };
    var topStr = top.map(function (a) { return a.name_es; }).join(", ");
    var sug = {
      motivo: ["Proceso de orientación vocacional para explorar opciones de formación técnica o universitaria.", "Acompañamiento para confirmar o reorientar la elección profesional actual."],
      conclu: d.plano ? ["El perfil de intereses aún se encuentra indiferenciado; conviene realizar actividades exploratorias antes de decidir una carrera."] : ["Se perfila una orientación predominante hacia las áreas " + topStr + " (código " + d.holland + "), coherente con las familias de carreras sugeridas."],
      rec: ["Revisar mallas curriculares, duración y empleabilidad de las 3 primeras familias afines.", "Agendar entrevista vocacional con la persona y, si corresponde, su familia para contrastar viabilidad."]
    };
    return { test: "voc", corto: "Informe vocacional (Holland)", titulo: "Informe de orientación vocacional", sub: "Intereses según el modelo de Holland (RIASEC)", cabeza: "BIVEC Open Lab · Orientación vocacional", pie: "BIVEC Open Lab · somosbivec.com/orientacion-vocacional · Manual BIVEC-MT-03 v1.0", archivo: archivo("Informe_Vocacional", d.nombre), evaluador: d.evaluador, centro: d.centro, logo: d.logo, pais: d.pais, sug: sug,
      ficha: comun(d, [["Curso o nivel", ""], ["Representante", ""]]).filter(function (f) { return f[0] !== "Ámbito" && f[0] !== "Sexo"; }), secciones: [
        { h: "Motivo de la orientación", b: [T("momento en que está la persona y qué decisión tiene que tomar")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: d.beta ? "Se aplicó el banco exploratorio BIVEC-IP-30 (30 actividades), en fase de calibración y sin baremos propios." : "Se aplicó el O*NET Mini Interest Profiler en español (30 actividades), que ordena los intereses en seis áreas. Mide lo que a la persona le gusta hacer; no mide capacidad ni rendimiento." }, T("otras fuentes: entrevista, notas, conversación con la familia")] },
        { h: "Resultados: áreas de interés", junto: 95, b: [{ t: "holland", filas: L.map(function (a) { return { c: a.code, n: a.name_es, v: a.score }; }) }, { t: "fijo", n: d.plano ? "Perfil sin una preferencia clara." : "Código de Holland: " + d.holland + ".", x: d.plano ? "Las áreas salieron muy parecidas entre sí, así que todavía no hay una preferencia clara. Conviene probar actividades y conversar antes de elegir." : "Las tres áreas principales son " + top.map(function (a) { return a.name_es + " (" + a.score + " de 20)"; }).join(", ") + "." }, { t: "tabla", cab: ["Área", "Puntaje", "Nivel", "Qué le interesa"], an: [24, 13, 15, 48], filas: L.map(function (a) { return [a.name_es + " (" + a.code + ")", a.score + " de 20", niv(a.score), a.subtitle_es || Q[a.code]]; }), marca: L.map(function (_, i) { return i < 3; }), neg: [0] }] },
        d.carreras && d.carreras.length ? { h: "Carreras para explorar", b: [{ t: "tabla", cab: ["Familia de carreras", "Afinidad", "Ruta universitaria", "Ruta técnica", "Salario de referencia"], an: [22, 11, 25, 22, 20], z: 8.5, filas: d.carreras.map(function (c, i) { return [(i + 1) + ". " + c.n, c.af + " %", c.uni || "—", c.tec || "—", c.sal || "—"]; }), neg: [0] }, { t: "nota", x: "Es una lista para investigar, no una recomendación cerrada. " + (d.fuente || "") }] } : null,
        { h: "Análisis de la entrevista", b: [T("fortalezas, dudas, situación económica, opinión de la persona y de su familia")] },
        { h: "Conclusiones", b: [T("qué se concluye y qué opciones quedan en pie")] },
        d.carreras && d.carreras.length ? { h: "Plan de acción", b: [T("pasos, responsables y fechas", "Comparar el plan de estudios de dos o tres carreras de la lista.\nConversar con una persona que trabaje en cada una.\nRevisar requisitos de ingreso, costos, becas y modalidad.\nReunirse otra vez para decidir.", 1)] } : null,
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "Los intereses cambian con la experiencia. " + LIMITE }, { t: "fijo", x: CONF + " Si la persona es menor de edad, se entrega también a su representante." }].concat(d.beta ? [] : [{ t: "nota", x: d.atrib || "Incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License. O*NET® es una marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado, avalado ni probado estas modificaciones." }]) }
      ].filter(Boolean) };
  }

  /** Grupo vocacional: { titulo, fecha, pais, st:{totalN,validN,flaggedN,means,sds,domCounts,topCareers}, lista:[[código, Holland, puntajes, carrera]], beta, metodo, atrib } */
  function grupoVoc(d) {
    var st = d.st, N = { R: "Realista", I: "Investigativo", A: "Artístico", S: "Social", E: "Empresarial", C: "Convencional" }, K = Object.keys(N).sort(function (a, b) { return st.means[b] - st.means[a]; }), pc = function (n) { return st.validN ? num(n / st.validN * 100, 0) + " %" : "—"; };
    return { test: "gvoc", corto: "Informe grupal vocacional", titulo: "Informe grupal de orientación vocacional", sub: "Intereses según el modelo de Holland (RIASEC)", cabeza: "BIVEC Open Lab · Orientación vocacional", pie: "BIVEC Open Lab · somosbivec.com/orientacion-vocacional · Manual BIVEC-MT-03 v1.0", archivo: archivo("Informe_Grupal_Vocacional", d.codigo || d.titulo), evaluador: d.evaluador, centro: d.centro, pais: d.pais,
      ficha: [["Grupo", d.titulo || ""], ["Fecha de corte", d.fecha || ""], ["Personas evaluadas", String(st.totalN)], ["Protocolos válidos", st.validN + (st.flaggedN ? " (" + st.flaggedN + " por revisar)" : "")]],
      secciones: [
        { h: "Motivo y objetivo", b: [T("para qué se evaluó al grupo y qué se va a decidir con el resultado")] },
        { h: "Instrumento", b: [{ t: "fijo", x: d.metodo }] },
        { h: "Intereses del grupo", junto: 100, b: [{ t: "barras", filas: K.map(function (k, i) { return { n: (i + 1) + ". " + N[k] + " (" + k + ")", v: st.means[k], max: 20, txt: num(st.means[k], 1) + " de 20", color: i < 3 ? NAVY : "7C8CA3" }; }) }, { t: "tabla", cab: ["Área", "Promedio", "Desviación", "Es la principal para"], an: [34, 20, 20, 26], filas: K.map(function (k) { return [N[k] + " (" + k + ")", num(st.means[k], 2), num(st.sds[k], 2), st.domCounts[k] + " (" + pc(st.domCounts[k]) + ")"]; }), marca: K.map(function (_, i) { return i < 3; }), neg: [0] }] },
        st.topCareers.length ? { h: "Carreras más afines en el grupo", b: [{ t: "tabla", cab: ["Familia de carreras", "Primera opción para"], an: [70, 30], filas: st.topCareers.map(function (c, i) { return [(i + 1) + ". " + c.name, c.count + " (" + c.pct + " %)"]; }), neg: [0] }] } : null,
        { h: "Conclusiones", b: [T("qué se concluye del grupo", "En el grupo predominan los intereses " + K.slice(0, 2).map(function (k) { return N[k].toLowerCase(); }).join(" y ") + ".")] },
        { h: "Recomendaciones", b: [T("actividades y seguimiento acordados", "Organizar ferias, visitas o charlas sobre las carreras más afines.\nEntrevistar primero a quienes no tienen una preferencia clara.\nCompartir a cada persona su propio informe.", 1)] },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "Los intereses orientan la conversación y no miden capacidad. El listado usa códigos y no nombres; debe guardarlo solo el equipo de orientación." }].concat(d.atrib ? [{ t: "nota", x: d.atrib }] : [], d.ref ? [{ t: "nota", x: d.ref }] : []) },
        { h: "Anexo: listado de participantes", anexo: 1, b: [{ t: "tabla", z: 8.5, cab: ["Código", "Holland", "R, I, A, S, E, C", "Carrera más afín"], an: [20, 16, 24, 40], filas: d.lista }].concat(st.flaggedN ? [{ t: "nota", x: "El asterisco señala respuestas que conviene revisar." }] : []) }
      ].filter(Boolean) };
  }

  /** Big Five de un grupo: el resumen que se anexa a una tesis o se entrega a una institución. d: { titulo, codigo, centro, evaluador, ambito, desde, hasta, est, dom, altas, bajas, sexo, edad, consent } */
  function grupoBf(d) {
    var e = d.est, D = d.dom, lvl = function (t) { return t < 44.8 ? "Bajo" : t > 55.2 ? "Alto" : "Promedio"; }, fuera = D.filter(function (x) { return lvl(x.m) !== "Promedio"; }), pc = function (a, b) { return b ? num(a / b * 100, 1) + " %" : "—"; }, tesis = /invest|acad/i.test(d.ambito || ""), org = /organ/i.test(d.ambito || ""), chico = e.usa < 10;
    var disp = D.slice().sort(function (a, b) { return (b.lo + b.hi) - (a.lo + a.hi); })[0];
    var sug = {
      objetivo: tesis ? ["Describir los rasgos de personalidad de los participantes como parte de una investigación académica.", "Los resultados se usarán de forma agregada, sin identificar a nadie."] : org ? ["Conocer el perfil del equipo para orientar acciones de desarrollo y comunicación.", "Los resultados se usarán de forma agregada y no para decidir sobre una persona."] : ["Conocer el perfil del grupo para orientar actividades de acompañamiento.", "Los resultados se usarán de forma agregada, sin identificar a nadie."],
      muestra: ["La participación fue voluntaria, mediante un enlace compartido con el grupo.", "La muestra es por conveniencia, así que los resultados describen a quienes participaron.", "La aplicación fue en línea y sin límite de tiempo."],
      conclu: ["Conviene mirar la distribución de cada factor y no solo el promedio.", "Los resultados describen al grupo y no a cada persona por separado."],
      rec: tesis ? ["Reportar los estadísticos junto con la fiabilidad obtenida en esta muestra.", "Discutir los resultados frente a estudios con población parecida.", "Señalar el tipo de muestreo como límite del estudio."] : ["Compartir los resultados generales con el grupo.", "Conversar en grupo qué ayuda y qué dificulta el trabajo conjunto.", "Repetir la medición si cambia la composición del grupo."]
    };
    return { test: "gbf", sinQr: 1, corto: "Informe grupal Big Five", titulo: "Informe grupal de personalidad", sub: "Cinco grandes factores y 30 facetas (BF-ES, IPIP-NEO-120)", cabeza: "BIVEC Open Lab · Test Big Five (BF-ES)", pie: "BIVEC Open Lab · somosbivec.com · BF-ES v1.3.0 (IPIP-NEO-120) · DOI 10.5281/zenodo.25072172", archivo: archivo("Informe_Grupal_BigFive", d.codigo || d.titulo), evaluador: d.evaluador, centro: d.centro, pais: d.pais, sug: sug,
      ficha: [["Estudio o grupo", d.titulo || ""], ["Código", d.codigo || ""], ["Institución", d.centro || ""], ["Ámbito", d.ambito || ""], ["Periodo", d.desde ? (d.desde === d.hasta ? d.desde : d.desde + " a " + d.hasta) : ""], ["Personas evaluadas", String(e.total)]],
      secciones: [
        { h: "Resumen", b: [T("", "Participaron " + e.total + " personas y " + e.validas + " respuestas pasaron los controles de calidad. " + (fuera.length ? "El grupo se aparta del promedio en " + fuera.map(function (x) { return x.n.toLowerCase() + " (" + lvl(x.m).toLowerCase() + ", T " + num(x.m, 1) + ")"; }).join(", ") + "." : "Los cinco factores del grupo están en el rango promedio (T 45 a 55).") + (disp && !chico ? " El factor con respuestas más variadas es " + disp.n.toLowerCase() + ": " + num(disp.lo + disp.hi, 0) + " % de las personas queda fuera del promedio." : "") + (chico ? " Con menos de 10 respuestas, estos datos son solo una primera mirada." : ""))] },
        { h: "Objetivo", b: [T("para qué se evaluó al grupo y qué se va a decidir con el resultado")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó el Test de Personalidad Big Five en español (BF-ES, 120 ítems, IPIP-NEO-120), que mide cinco factores y 30 facetas. Los puntajes se expresan en escala T (media 50, desviación 10). La aplicación fue en línea en somosbivec.com, con aceptación del consentimiento informado antes de la primera pregunta." }, T("cómo se eligió a los participantes y en qué condiciones respondieron")] },
        { h: "Participantes y calidad de las respuestas", b: [{ t: "tabla", cab: ["Dato", "Personas", "Porcentaje"], an: [56, 22, 22], neg: [0], filas: [["Respondieron", String(e.total), "100,0 %"]].concat(d.consent == null ? [] : [["Aceptaron el consentimiento informado", String(d.consent), pc(d.consent, e.total)]], [["Respuestas válidas", String(e.validas), pc(e.validas, e.total)], ["Por revisar (muy rápidas o repetidas)", String(e.total - e.validas), pc(e.total - e.validas, e.total)]], d.sexo || []) }].concat(d.edad ? [{ t: "nota", x: d.edad }] : []) },
        { h: "Resultados: perfil del grupo", junto: 84, b: [{ t: "perfil", alt: "Perfil promedio de los cinco factores", min: 20, max: 80, centro: 50, banda: [45, 55], marcas: [30, 40, 50, 60, 70], filas: D.map(function (x) { return { n: x.n + " (" + x.c + ")", izq: x.izq || "", der: x.der || "", v: x.m, txt: "T " + num(x.m, 1) + " · " + lvl(x.m) }; }) }, { t: "nota", x: "La franja sombreada es el rango promedio (T 45 a 55). Cálculos con " + e.usa + " respuestas" + (e.usa === e.validas ? " válidas." : ".") }, { t: "tabla", cab: ["Factor", "Media", "DE", "Mín. a máx.", "Bajo", "Promedio", "Alto"].concat(d.alfa ? ["Alfa"] : []), an: [30, 10, 9, 17, 10, 13, 10].concat(d.alfa ? [9] : []), neg: [0], filas: D.map(function (x) { return [x.n + " (" + x.c + ")", num(x.m, 1), num(x.de, 1), num(x.min, 0) + " a " + num(x.max, 0), num(x.lo, 0) + " %", num(x.mid, 0) + " %", num(x.hi, 0) + " %"].concat(d.alfa ? [x.a == null ? "—" : num(x.a, 2)] : []); }), marca: D.map(function (x) { return lvl(x.m) !== "Promedio"; }) }].concat(d.alfa ? [{ t: "nota", x: "Alfa de Cronbach calculada en este grupo con los 24 ítems de cada factor. Desde 0,70 suele considerarse aceptable." }] : []) },
        d.altas && d.altas.length ? { h: "Facetas que más destacan", b: [{ t: "tabla", cab: ["Más altas", "T", "Más bajas", "T"], an: [38, 12, 38, 12], neg: [0, 2], filas: d.altas.map(function (x, i) { var y = d.bajas[i] || ["", ""]; return [x[0], num(x[1], 1), y[0], y[1] === "" ? "" : num(y[1], 1)]; }) }] } : null,
        { h: "Conclusiones", b: [T("qué se concluye del grupo", fuera.length ? "Lo más característico del grupo es " + fuera.map(function (x) { return x.n.toLowerCase() + " en nivel " + lvl(x.m).toLowerCase(); }).join(" y ") + "." : "El grupo muestra un perfil equilibrado, sin factores que se alejen del promedio.")] },
        { h: "Recomendaciones", b: [T("actividades y seguimiento acordados", sug.rec.join("\n"), 1)] },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "Este informe describe al grupo y no a cada persona. La muestra no representa a una población si no se eligió con ese fin. No contiene nombres ni respuestas individuales y no debe usarse para decidir sobre una persona." }] }
      ].filter(Boolean) };
  }

  /** MDT-58 (Ecuador), copia personal. El documento que pide la norma es el del grupo, no este. */
  function mdt(d) {
    var r = d.res, D = r.dimensions.slice().sort(function (a, b) { return a.score / a.max - b.score / b.max; }), ojo = D.filter(function (x) { return x.band.key !== "bajo"; }), P = d.acciones || {}, crit = r.protocolAlerts || [];
    var sug = {
      obs: ["Aplicación individual orientativa con fines de autoconocimiento preventivo.", "Se conversó el contexto de carga laboral y condiciones actuales del puesto."],
      rec: ojo.length ? ["Priorizar acciones preventivas en " + ojo.slice(0, 2).map(function (x) { return x.name.toLowerCase(); }).join(" y ") + ".", "Realizar evaluación grupal anónima (n >= 5) para construir el Programa de Prevención Psicosocial exigido en el SUT."] : ["Mantener los factores protectores actuales y repetir la evaluación anual según normativa MDT."]
    };
    return legal(d, { corto: "Resumen personal MDT-58", titulo: "Resumen personal de riesgo psicosocial", sub: "Cuestionario oficial MDT-58, Ministerio del Trabajo del Ecuador (58 preguntas)", cabeza: "BIVEC Open Lab · MDT-58 Ecuador", pre: "Resumen_Personal_MDT58", sug: sug }, [
      { h: "Resultado general", b: [{ t: "fijo", n: r.total + " de 232 puntos, " + r.band.label.toLowerCase() + ".", x: "En este cuestionario, más puntaje significa menos riesgo." }].concat(crit.length ? [{ t: "fijo", n: "Aviso:", x: "Hay respuestas desfavorables en " + crit.map(function (a) { return a.name.toLowerCase(); }).join(", ") + ". Para pedir protección o una investigación hay que usar el canal confidencial de denuncia de la empresa, porque esta encuesta no recoge la identidad. " + ayuda("EC") }] : []) },
      { h: "Las ocho dimensiones, de mayor a menor riesgo", junto: 100, b: [{ t: "barras", filas: D.map(function (x) { return { n: x.name, v: x.score, max: x.max, txt: x.score + " de " + x.max + " · " + x.band.label, color: x.band.color }; }) }, { t: "nota", x: "Una barra más larga significa mejor situación." }] },
      { h: "Otros puntos importantes", junto: 70, b: [{ t: "tabla", cab: ["Tema", "Puntaje", "Nivel", "Qué corresponde"], an: [34, 14, 18, 34], filas: r.subdimensionsD8.map(function (x) { return [x.name, x.score + " de " + x.max, x.band.label, x.pedvalLevel === "critical" ? "Activar protocolo de acoso" : x.pedvalLevel === "preventive" ? "Reforzar la prevención" : "Seguimiento habitual"]; }), marca: r.subdimensionsD8.map(function (x) { return x.pedvalLevel === "critical"; }), neg: [0] }] }
    ].concat(ojo.length ? [{ h: "Qué puede mejorar la empresa", b: ojo.map(function (x) { var p = P[x.code] || {}; return { t: "fijo", n: x.name + ":", x: p.p1 || x.action || "" }; }) }] : [], [{ h: "Observaciones y seguimiento", b: [T("contexto del puesto y observaciones del evaluador"), T("medidas y seguimiento acordado")] }]), "El informe técnico que exige el Ministerio del Trabajo se hace con las respuestas anónimas de todo el grupo.");
  }
  /** NOM-035 (México), copia personal de las Guías II y III. */
  function nom(d) {
    var r = d.res, n = r.guide === "g2" ? 46 : 72, D = r.domains.slice().sort(function (a, b) { return b.score / b.max - a.score / a.max; }), ojo = D.filter(function (x) { return !/^(nulo|bajo)$/.test(x.level); }), P = d.acciones || {};
    var sug = {
      obs: ["Evaluación individual orientativa conforme a la Guía " + (n === 46 ? "II" : "III") + " de la NOM-035-STPS-2018.", "Se revisaron condiciones laborales percibidas sin vincular resultados con sanciones."],
      rec: ojo.length ? ["Atender de forma prioritaria los dominios en alerta: " + ojo.slice(0, 2).map(function (x) { return x.name.toLowerCase(); }).join(" y ") + ".", "Consolidar resultados grupales anónimos para el Programa de Prevención (Numeral 7.7 NOM-035)."] : ["Conservar las prácticas preventivas vigentes y dar seguimiento en el siguiente ciclo bienal."]
    };
    return legal(d, { corto: "Resumen personal NOM-035", titulo: "Resumen personal de riesgo psicosocial", sub: "NOM-035-STPS-2018, Guía de Referencia " + (n === 46 ? "II" : "III") + " (" + n + " preguntas), México", cabeza: "BIVEC Open Lab · NOM-035 México", pre: "Resumen_Personal_NOM035", sug: sug }, [
      { h: "Resultado general", b: [{ t: "fijo", n: r.cFinal + " de " + (r.maxScore || n * 4) + " puntos, nivel " + r.levelLabel.toLowerCase() + ".", x: "En este cuestionario, más puntaje significa más riesgo." }] },
      { h: "Dominios, de mayor a menor puntaje", junto: 110, b: [{ t: "barras", filas: D.map(function (x) { return { n: x.name, v: x.score, max: x.max, txt: x.score + " de " + x.max + " · " + x.levelLabel, color: x.color }; }) }] },
      { h: "Resultados por categoría", junto: 50, b: [{ t: "tabla", cab: ["Categoría", "Puntaje", "Nivel"], an: [56, 22, 22], filas: r.categories.map(function (x) { return [x.name, x.score + " de " + x.max, x.levelLabel]; }), marca: r.categories.map(function (x) { return /alto/.test(x.level); }), neg: [0] }] }
    ].concat(ojo.length ? [{ h: "Qué puede mejorar la empresa", b: ojo.map(function (x) { var p = P[x.name] || {}; return { t: "fijo", n: x.name + ":", x: p.n1 || "" }; }).filter(function (x) { return x.x; }) }] : [], [{ h: "Observaciones y seguimiento", b: [T("contexto del puesto y observaciones del evaluador"), T("medidas y seguimiento acordado")] }]), "El informe que exige la STPS (numeral 7.7) se hace con las respuestas anónimas de todo el centro de trabajo.");
  }
  /** NOM-035 Guía I: acontecimientos traumáticos severos. */
  function ats(d) {
    var r = d.res, S = [["I", "Acontecimiento traumático severo", 6, 1], ["II", "Recuerdos persistentes", 2, 1], ["III", "Evitación", 7, 3], ["IV", "Afectación", 5, 2]], si = r.requiresClinicalReferral;
    var sug = {
      obs: ["Aplicación confidencial de la Guía de Referencia I (NOM-035-STPS-2018, Numeral 5.5).", "Se resguarda la confidencialidad clínica conforme a NOM-004-SSA3-2012."],
      rec: si ? ["Canalizar de inmediato y de forma confidencial a valoración médica o psicológica especializada.", "Documentar acuse de canalización y seguimiento en 15 días sin exponer detalles al área administrativa."] : ["No se requiere canalización clínica en este momento; mantener acceso abierto al canal de apoyo."]
    };
    return legal(d, { corto: "Resultado Guía I NOM-035", titulo: "Resultado de la Guía de Referencia I", sub: "NOM-035-STPS-2018, acontecimientos traumáticos severos (20 preguntas), México", cabeza: "BIVEC Open Lab · NOM-035 Guía I", pre: "NOM035_Guia_I", sug: sug }, [
      { h: "Resultado", b: [{ t: "fijo", n: si ? "Requiere valoración clínica." : "No requiere valoración clínica.", x: si ? "Se reportó un acontecimiento traumático y las respuestas superan el umbral de la norma. Corresponde ofrecer atención médica o psicológica de forma confidencial (numeral 5.5)." : r.stoppedEarly ? "No se reportó haber vivido o presenciado un acontecimiento traumático severo en el trabajo." : "Se reportó un acontecimiento, pero las respuestas no superan los umbrales de la norma." }].concat(si ? [{ t: "fijo", n: "Ayuda disponible:", x: ayuda("MX") }] : []) },
      { h: "Respuestas por sección", junto: 55, b: [{ t: "barras", filas: S.map(function (x) { var v = r.sections[x[0]], a = v >= x[3] && (x[0] === "I" || !r.stoppedEarly); return { n: x[0] + ". " + x[1], v: v, max: x[2], txt: v + " de " + x[2] + (a ? " · supera el umbral" : " · bajo el umbral"), color: a ? "B91C1C" : "0F766E", corte: x[3] }; }) }, { t: "nota", x: "La línea vertical marca el umbral de cada sección. En la sección I, una sola respuesta afirmativa abre las demás." }] },
      { h: "Respuestas a las 20 preguntas", b: [{ t: "tabla", cab: ["Sección", "Pregunta", "Respuesta"], an: [11, 74, 15], z: 8.5, filas: (r.itemized || []).map(function (x) { return [x.section + "." + x.n, x.text, x.yes ? "Sí" : "No"]; }), marca: (r.itemized || []).map(function (x) { return x.yes; }) }] },
      { h: "Observaciones clínicas y canalización", b: [T("observaciones de la entrevista y contexto confidencial"), T("plan de canalización y seguimiento")] }
    ], "La Guía I es un cuestionario de identificación y no un diagnóstico de estrés postraumático. Contiene datos de salud: debe guardarlo solo el servicio médico o psicológico.");
  }
  /** Escala de Autoestima de Rosenberg (RSES-10): { total, posSum, negSum, lvl, interp, rows, nombre, fecha, pais } */
  function rses(d) {
    var tot = Number(d.total || 0), bajo = tot <= 25, medio = tot >= 26 && tot <= 29;
    var sug = {
      motivo: ["Evaluación de autoestima global mediante Escala de Rosenberg (RSES-10) como apoyo clínico o educativo.", "Valoración inicial solicitada para identificar fortalezas de autovaloración."],
      conclu: bajo ? ["La puntuación (" + tot + "/40) se ubica en rango bajo (<= 25), señalando autocrítica elevada o vulnerabilidad en la autovaloración que conviene explorar en entrevista."] : medio ? ["La puntuación (" + tot + "/40) se ubica en rango medio (26–29), con áreas estables y oportunidades de fortalecimiento personal."] : ["La puntuación (" + tot + "/40) se ubica en rango elevado (30–40), reflejando autovaloración positiva y aceptación personal estable."],
      rec: bajo ? ["Explorar en entrevista factores emocionales asociados (p. ej. PHQ-9 / GAD-7) y red de apoyo.", "Trabajar metas graduadas de autoeficacia y repetir RSES-10 en 4 a 8 semanas."] : ["Reforzar hábitos y vínculos que sostienen la autovaloración actual.", "Contrastar los resultados con el contexto vital en sesión de devolución."]
    };
    return { test: "rses", corto: "Informe Autoestima Rosenberg", titulo: "Informe de evaluación de autoestima (RSES-10)", sub: "Escala de Autoestima de Rosenberg en español (10 ítems; Martín-Albo et al., 2007)", cabeza: "BIVEC Open Lab · Autoestima Rosenberg (RSES-10)", pie: "BIVEC Open Lab · somosbivec.com/escala-rosenberg · Validación Martín-Albo et al. (2007)", archivo: archivo("Informe_Autoestima_Rosenberg", d.nombre), evaluador: d.evaluador, centro: d.centro, logo: d.logo, pais: d.pais, sug: sug,
      ficha: comun(d), secciones: [
        { h: "Motivo de la evaluación", b: [T("quién solicita la evaluación y qué pregunta busca responder")] },
        { h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó la Escala de Autoestima de Rosenberg en español (RSES-10, 10 ítems, rango 10 a 40; ítems 3, 5, 8, 9 y 10 invertidos). Puntos de corte orientativos: 10–25 baja, 26–29 media, 30–40 elevada." }, T("otras técnicas usadas: entrevista, observación, otras escalas")] },
        { h: "Resultados", junto: 75, b: [{ t: "niveles", alt: "Puntaje RSES-10 de 10 a 40", filas: [{ n: "Autoestima global (RSES-10)", v: tot, max: 40, txt: tot + " de 40 · " + (d.lvl || ""), corte: 25, tramos: [[25, R], [29, A], [40, V]], sub: "Ítems directos: " + (d.posSum || 0) + "/20 · Ítems invertidos: " + (d.negSum || 0) + "/20" }] }, { t: "nota", x: "Rojo: baja (<= 25). Amarillo: media (26–29). Verde: elevada (30–40)." }, { t: "fijo", n: "Lectura psicométrica:", x: d.interp || "" }] },
        { h: "Conclusiones", b: [T("conclusión sobre autovaloración y contexto", sug.conclu[0])] },
        { h: "Recomendaciones", b: [T("pasos y seguimiento recomendados", sug.rec.join("\n"), 1)] },
        { h: "Alcance y confidencialidad", b: [{ t: "fijo", x: LIMITE }, { t: "fijo", x: CONF }] },
        d.rows && d.rows.length ? { anexo: 1, h: "Anexo: respuestas por ítem", b: [{ t: "tabla", cab: ["Reactivo", "Respuesta bruta (1–4)", "Puntaje calificado (1–4)"], an: [56, 22, 22], filas: d.rows, neg: [0] }] } : null
      ].filter(Boolean) };
  }
  function legal(d, c, S, nota) {
    return { test: "legal", firma: false, corto: c.corto, titulo: c.titulo, sub: c.sub, cabeza: c.cabeza, pie: "BIVEC Open Lab · somosbivec.com", archivo: archivo(c.pre, d.folio), centro: d.centro, evaluador: "", sug: c.sug || null,
      ficha: [["Persona evaluada", d.nombre || "Anónimo"], ["Fecha de evaluación", d.fecha || ""], ["Folio", d.folio || ""], ["Centro de trabajo", d.centro || ""]],
      secciones: S.concat([{ h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "Esta es una copia personal. " + nota }, { t: "fijo", x: "Los resultados individuales son confidenciales y no deben usarse para sancionar ni para decidir sobre un empleo." }] }]) };
  }

  if (global.addEventListener) {
    global.addEventListener("bivec:entitlement-unlocked", function (ev) {
      try {
        var raw = sessionStorage.getItem("bivec:pending_report_pass");
        var p = raw ? JSON.parse(raw) : null;
        if (raw) sessionStorage.removeItem("bivec:pending_report_pass");
        var det = (ev && ev.detail) || {};
        // Respaldo si el navegador móvil limpió sessionStorage durante la vuelta desde Creem
        if ((!p || !p.m) && det.activated && det.plan === "report_pass") {
          var latest = leeGuardados()[0];
          if (latest && latest.m && Date.now() - Number(latest.ts || 0) < 3600000) {
            p = { m: latest.m, kb: latest.kb, directo: 1, ts: latest.ts };
          }
        }
        if (!p || !p.m || Date.now() - Number(p.ts || 0) > 3600000) return;
        if (det.activated && det.plan === "report_pass" && p.kb) {
          var grants = JSON.parse(localStorage.getItem("bivec:report_pass_grants") || "[]");
          var arr = Array.isArray(grants) ? grants : [];
          if (!arr.some(function (g) { return g && g.kb === p.kb; })) {
            arr.unshift({ kb: p.kb, checkout_id: String(det.checkout_id || ""), ts: Date.now() });
            localStorage.setItem("bivec:report_pass_grants", JSON.stringify(arr.slice(0, 25)));
          }
          guardaSnapshot(p.m, p.kb, null, true);
        }
        if (!act) {
          setTimeout(function () {
            if (global.BivecPaywall && typeof global.BivecPaywall.close === "function") {
              try { global.BivecPaywall.close(true); } catch (e2) {}
            }
            abrir(p.m, { directo: p.directo, pro: true });
          }, 900);
        }
      } catch (e) {}
    });
  }

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    var _autoSv = function () {
      try {
        if (leeGuardados().length) montarGuardados(null, {});
      } catch (e) {}
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", _autoSv, { once: true });
    else if (typeof setTimeout === "function") setTimeout(_autoSv, 0);
  }

  global.BivecInforme = { excel: excel, comprobar: comprobar, libre: libre, marcaAgua: marcaAgua, muestraPdf: muestraPdf, abrir: abrir, pdf: pdf, bytesWord: bytesWord, pdfDentro: pdfDentro, cerrar: cierra, montarGuardados: montarGuardados, listarGuardados: leeGuardados, borrarGuardado: borraGuardado, modelos: { bf: bf, phq: phq, cbi: cbi, voc: voc, grupoVoc: grupoVoc, grupoBf: grupoBf, mdt: mdt, nom: nom, ats: ats, rses: rses }, _: { word: word, pdfDoc: pdfDoc, estado: estado, tienePaseInforme: tienePaseInforme, guardaSnapshot: guardaSnapshot } };
})(window);

(function(){
  var API_BASE = "https://api.somosbivec.com";
  var K_QTHEME = "bivec:quiz_theme";
  var K_GUEST_CBI = "bivec:cbi19_guest_studies_v1";
  var FREQ_ANCHORS = [
    {v:0, l:"Nunca"}, {v:1, l:"Solo alguna vez"}, {v:2, l:"Algunas veces"}, {v:3, l:"Muchas veces"}, {v:4, l:"Siempre"}
  ];
  var INT_ANCHORS = [
    {v:0, l:"En muy bajo grado"}, {v:1, l:"En bajo grado"}, {v:2, l:"Algo"}, {v:3, l:"En alto grado"}, {v:4, l:"En muy alto grado"}
  ];
  var ITEMS_BASE = [
    {id:"pb1", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia te sientes cansado/a?"},
    {id:"pb2", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia estás físicamente agotado/a?"},
    {id:"pb3", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia estás psicológicamente agotado/a?"},
    {id:"pb4", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia piensas «no puedo más»?"},
    {id:"pb5", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia te sientes agotado/a?"},
    {id:"pb6", sub:"PB", subLbl:"Parte 1 · Desgaste Personal", anc:"freq", rev:false, t:"¿Con qué frecuencia te sientes débil y susceptible de enfermar?"},
    {id:"wb1", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"int",  rev:false, t:"¿Tu trabajo es emocionalmente agotador?"},
    {id:"wb2", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"int",  rev:false, t:"¿Te sientes quemado/a o desgastado/a por tu trabajo?"},
    {id:"wb3", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"int",  rev:false, t:"¿Te sientes frustrado/a por tu trabajo?"},
    {id:"wb4", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"freq", rev:false, t:"¿Te sientes agotado/a al final de tu jornada laboral?"},
    {id:"wb5", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"freq", rev:false, t:"¿Por la mañana te agota pensar en otro día de trabajo?"},
    {id:"wb6", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"freq", rev:false, t:"¿Sientes que cada hora de trabajo es agotadora?"},
    {id:"wb7", sub:"WB", subLbl:"Parte 2 · Desgaste Laboral", anc:"freq", rev:true,  t:"¿Tienes suficiente energía para la familia y los amigos durante el tiempo libre?"},
    {id:"cb1", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"int",  rev:false, t:"¿Es duro trabajar con {N}?"},
    {id:"cb2", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"int",  rev:false, t:"¿Trabajar con {N} consume tu energía?"},
    {id:"cb3", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"int",  rev:false, t:"¿Es frustrante trabajar con {N}?"},
    {id:"cb4", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"int",  rev:false, t:"¿Sientes que das más de lo que recibes cuando trabajas con {N}?"},
    {id:"cb5", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"freq", rev:false, t:"¿Estás cansado/a de trabajar con {N}?"},
    {id:"cb6", sub:"CB", subLbl:"Parte 3 · Desgaste con {N}", anc:"freq", rev:false, t:"¿A veces te preguntas cuánto tiempo podrás continuar trabajando con {N}?"}
  ];
  var HELPLINES = [
    {iso:"AR", c:"Argentina", n:"Línea Nacional Salud Mental (Min. Salud) / CAS", p:"0800-999-0091 / 135", t:"08009990091", e:"911 / 107", s:"0800-999-0091 opera 24/7 en todo el país"},
    {iso:"BO", c:"Bolivia", n:"Familia Segura (UNICEF / red nacional)", p:"800 11 3040", t:"800113040", e:"110 / 911", s:"Gratuita todos los días · WhatsApp +591 77797667"},
    {iso:"CL", c:"Chile", n:"Línea Prevención del Suicidio (MINSAL)", p:"*4141", t:"*4141", e:"131 / 133", s:"24/7 gratuita desde celulares y fijos"},
    {iso:"CO", c:"Colombia", n:"Línea 106 de Salud Mental (MinSalud / territorial)", p:"106", t:"106", e:"123", s:"24/7 gratuita (Bogotá WhatsApp 300 754 8933)"},
    {iso:"CR", c:"Costa Rica", n:"Línea Aquí Estoy (CPPCR) / 9-1-1", p:"800-273-7869", t:"8002737869", e:"911", s:"L-V 14:00-22:00, Sáb 09:00-16:00 · 911 opera 24/7"},
    {iso:"CU", c:"Cuba", n:"Línea Confidencial 103 (MINSAP / Prosalud)", p:"103", t:"103", e:"106 / 105", s:"Nacional, confidencial y anónima"},
    {iso:"DO", c:"República Dominicana", n:"Cuida tu Salud Mental (MSP / OGTIC)", p:"*811 / 809-200-1400", t:"8092001400", e:"911", s:"24/7 gratuita y confidencial"},
    {iso:"EC", c:"Ecuador", n:"Línea 171 (Opción 6) · MSP / ECU 911", p:"171 opc. 6", t:"171", e:"911", s:"Gratuita nacional · respaldo 24/7 ECU 911"},
    {iso:"ES", c:"España", n:"Línea 024 de Conducta Suicida (Min. Sanidad)", p:"024", t:"024", e:"112", s:"24/7 gratuita, confidencial y chat"},
    {iso:"GQ", c:"Guinea Ecuatorial", n:"Sin línea nacional 24/7 dedicada (OMS)", p:"Emergencias 112", t:"112", e:"112 / 114", s:"Acudir a urgencias (Hosp. Regional) o findahelpline.com"},
    {iso:"GT", c:"Guatemala", n:"Línea 1582 Te Escucha (FUNDEGUA) / Cruz Roja 125", p:"1582 / 125", t:"1582", e:"110 / 122 / 123", s:"Gratuita · WhatsApp 3007-1582 (24/7)"},
    {iso:"HN", c:"Honduras", n:"Teléfono de la Esperanza (Línea 150)", p:"150", t:"150", e:"911", s:"Gratuita L-S 08:00-20:00 · fuera de horario 911"},
    {iso:"MX", c:"México", n:"Línea de la Vida (CONASAMA / Sec. Salud)", p:"800 911 2000", t:"8009112000", e:"911", s:"24/7 gratuita y confidencial"},
    {iso:"NI", c:"Nicaragua", n:"Sin línea nacional 24/7 estatal (red CAPS / MINSA)", p:"Urgencias 118 / 128", t:"118", e:"118 / 128 / 911", s:"Atención gratuita presencial en CAPS o chat aquiestoy.chat"},
    {iso:"PA", c:"Panamá", n:"Línea 147 (MIDES) y Línea 169 (MINSA/INSAM)", p:"147 / 169", t:"147", e:"911", s:"147 opera 24/7 gratuita (llamada y chat)"},
    {iso:"PE", c:"Perú", n:"Línea 113 Salud, Opción 5 (MINSA)", p:"113 opc. 5", t:"113", e:"106 / 911", s:"24/7 gratuita · WhatsApp 955 557 000"},
    {iso:"PR", c:"Puerto Rico", n:"Línea PAS (ASSMCA) y Línea 988", p:"988 / 1-800-981-0023", t:"988", e:"911", s:"24/7 gratuita, confidencial y chat"},
    {iso:"PY", c:"Paraguay", n:"Línea 155 de Salud Mental (MSPBS)", p:"155", t:"155", e:"911", s:"24/7 gratuita y confidencial"},
    {iso:"SV", c:"El Salvador", n:"Línea 131 (MINSAL) y Te Escucho (ISSS)", p:"131 / 7071-1302", t:"131", e:"911", s:"24/7 gratuita abierta a toda la población"},
    {iso:"US", c:"Estados Unidos (Español)", n:"Línea 988 de Prevención y Crisis (Opc. 2)", p:"988 (opc. 2)", t:"988", e:"911", s:"24/7 gratuita en español · SMS AYUDA al 988"},
    {iso:"UY", c:"Uruguay", n:"Línea Vida (ASSE / MSP) y Apoyo 0800 1920", p:"0800 0767 / *0767", t:"08000767", e:"911 / 105", s:"24/7 gratuita y universal"},
    {iso:"VE", c:"Venezuela", n:"Línea LAPSI (Fed. Psicólogos de Venezuela)", p:"+58 424-2907338", t:"+584242907338", e:"911 / 171", s:"Voluntaria (V-D) · emergencias 24/7 VEN 911"}
  ];
  var PHONE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

  var ST = {
    includeClient: true,
    targetNoun: "clientes o usuarios",
    register: "tu",
    includeJdr: false,
    jdrAnswers: {},
    sgicObj: null,
    b2bAnalysis: null,
    activeItems: [],
    idx: 0,
    answers: {},
    para: {},
    qShownAt: 0,
    lockedUntil: 0,
    tabBlurs: 0,
    curItemBlurs: 0,
    startedAt: 0,
    edu: "",
    groupPurpose: "organizaciones",
    consentAccepted: false,
    consentTs: null,
    consentVer: "",
    studyCode: "",
    studyMeta: null,
    panelCode: "",
    panelKey: "",
    panelProto: 0,
    panelData: null,
    viewingFromPanel: false,
    directMode: false,
    subId: "",
    lastRes: null,
    inputMode: (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ? "touch" : "mouse",
    b2bSource: "demo",
    fastStreak: 0,
    speedNudgeCount: 0,
    speedLastNudgeIdx: -10,
    speedModalOpen: false,
    pendingAdvanceAfterSpeed: false,
    speedBtnTimer: null
  };

  var _cbiHistQuiz = false;
  var _cbiHistIgn = false;
  var _toastT = null;

  function _escH(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  window._bvcEsc = _escH;
  function showToast(msg, isErr){
    var t = document.getElementById("bivecToast");
    if(!t) return;
    t.textContent = msg;
    t.className = "toast-pill no-print show" + (isErr ? " err" : "");
    clearTimeout(_toastT);
    _toastT = setTimeout(function(){ t.classList.remove("show"); }, 2800);
  }
  function getSessTok(){ try { return localStorage.getItem("bivec:session") || ""; } catch(e){ return ""; } }

  function syncThemeColorMeta(){
    var m = document.getElementById("metaThemeColor");
    if(!m) return;
    if(!document.body.classList.contains("quiz-mode")){ m.content = "#FFFFFF"; return; }
    m.content = document.body.classList.contains("quiz-night") ? "#12161F" : "#F6F5F1";
  }
  function applyQuizTheme(isNight){
    document.body.classList.toggle("quiz-night", Boolean(isNight));
    var b = document.getElementById("quizThemeBtn");
    if(b){
      b.setAttribute("aria-pressed", isNight ? "true" : "false");
      b.setAttribute("aria-label", isNight ? "Cambiar a modo papel cálido" : "Activar modo descanso visual nocturno");
      b.title = isNight ? "Modo papel cálido" : "Modo noche / descanso visual";
    }
    syncThemeColorMeta();
  }
  function initQuizTheme(){
    var saved = null;
    try { saved = localStorage.getItem(K_QTHEME); } catch(e){}
    var preferDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyQuizTheme(saved ? (saved === "night") : preferDark);
  }
  window.toggleCbiNight = function(){
    var on = !document.body.classList.contains("quiz-night");
    applyQuizTheme(on);
    try { localStorage.setItem(K_QTHEME, on ? "night" : "day"); } catch(e){}
  };

  var K_CBI_LAST_REP = "bivec:cbi19_last_report_v1";
  function _progKey(){ return "bivec:cbi19_prog_v2_" + (ST.studyCode || "open"); }
  function saveCbiProgress(){
    if(ST.panelCode && !ST.studyCode) return;
    try {
      localStorage.setItem(_progKey(), JSON.stringify({
        includeClient: ST.includeClient,
        targetNoun: ST.targetNoun,
        register: ST.register || "tu",
        includeJdr: Boolean(ST.includeJdr),
        jdrAnswers: ST.jdrAnswers || {},
        idx: ST.idx,
        answers: ST.answers,
        para: ST.para,
        tabBlurs: ST.tabBlurs,
        startedAt: ST.startedAt,
        subId: ST.subId,
        consentAccepted: Boolean(ST.consentAccepted),
        consentTs: ST.consentTs || null,
        consentVer: ST.consentVer || "",
        savedAt: Date.now()
      }));
    } catch(e){
      console.warn("[BIVEC CBI] Could not save local progress:", e);
      if (e && e.name === "QuotaExceededError" && !saveCbiProgress._warned && typeof showToast === "function") {
        saveCbiProgress._warned = true;
        showToast("Almacenamiento local lleno: evita cerrar esta pestaña hasta terminar el cuestionario.", true);
      }
    }
  }
  function loadCbiProgress(){
    if(ST.panelCode && !ST.studyCode) return null;
    try {
      var raw = JSON.parse(localStorage.getItem(_progKey()) || sessionStorage.getItem(_progKey()) || "null");
      if(!raw || !raw.answers) return null;
      if(raw.savedAt && (Date.now() - Number(raw.savedAt)) > 86400000){
        clearCbiProgress();
        return null;
      }
      return raw;
    } catch(e){ return null; }
  }
  function clearCbiProgress(){
    try { sessionStorage.removeItem(_progKey()); } catch(e){}
    try { localStorage.removeItem(_progKey()); } catch(e){}
  }

  function syncSavedHint(){
    if(ST.panelCode) return;
    var hint = document.getElementById("savedProgHint");
    var lbl = document.getElementById("btnStartLbl");
    var btnC = document.getElementById("btnClearSaved");
    var saved = loadCbiProgress();
    var cnt = saved && saved.answers ? Object.keys(saved.answers).length : 0;
    if(cnt > 0){
      var tot = saved.includeClient === false ? 13 : 19;
      if(hint){ hint.style.display = "block"; hint.textContent = "Progreso guardado automáticamente en este dispositivo (" + cnt + " / " + tot + ")."; }
      if(lbl) lbl.textContent = "Continuar (" + cnt + " / " + tot + ")";
      if(btnC) btnC.style.display = "inline-flex";
      if(saved.consentAccepted){
        ST.consentAccepted = true;
        if(saved.consentTs) ST.consentTs = saved.consentTs;
        if(saved.consentVer) ST.consentVer = saved.consentVer;
        var chk = document.getElementById("chkConsent");
        if(chk) chk.checked = true;
      }
    } else {
      if(lbl) lbl.textContent = ST.studyCode ? "Comenzar evaluación" : "Aplicar para mí";
      if(btnC) btnC.style.display = "none";
      if(hint){
        if(!ST.studyCode && getSessTok()){
          hint.style.display = "block";
          hint.innerHTML = '● Sesión activa · Las evaluaciones a 1 persona o grupos se guardarán directo en <a href="../app/" style="text-decoration:underline;" rel="nofollow">Mi cuenta</a>.';
        } else {
          hint.style.display = "none";
        }
      }
    }
  }
  window.clearSavedAndReset = function(){
    clearCbiProgress();
    ST.answers = {}; ST.para = {}; ST.idx = 0; ST.subId = "";
    syncSavedHint();
    showToast("Progreso reiniciado");
  };

  function getBivecBatterySid(){
    try {
      var raw = JSON.parse(localStorage.getItem("bivec:battery_sid_v1") || "null");
      if(raw && raw.id && (Date.now() - Number(raw.ts || 0)) < 86400000) return raw.id;
      var id = "bs_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("bivec:battery_sid_v1", JSON.stringify({ id: id, ts: Date.now() }));
      return id;
    } catch(e){ return null; }
  }

  document.addEventListener("visibilitychange", function(){
    if(document.hidden && document.getElementById("scrRun").classList.contains("active")){
      ST.tabBlurs++;
      ST.curItemBlurs = Math.min(15, (ST.curItemBlurs || 0) + 1);
      saveCbiProgress();
    }
  });
  window.addEventListener("beforeunload", function(e){
    if(document.getElementById("scrRun").classList.contains("active") && Object.keys(ST.answers || {}).length > 0){
      saveCbiProgress();
      e.preventDefault();
      e.returnValue = "";
    }
  });
  window.addEventListener("popstate", function(ev){
    if(window.BivecPaywall && typeof window.BivecPaywall.isOpen === "function" && window.BivecPaywall.isOpen()){
      window.BivecPaywall.close(true);
      return;
    }
    if(_cbiHistIgn){ _cbiHistIgn = false; ev.stopImmediatePropagation(); return; }
    if(document.getElementById("scrRun").classList.contains("active")){
      if(ST.idx > 0){
        prevQ();
        try { history.pushState({ cbiQuiz: 1 }, ""); _cbiHistQuiz = true; } catch(e){}
      } else {
        pauseCbiQuiz(true);
      }
      return;
    }
    if(document.getElementById("scrFinish").classList.contains("active")){
      goBackToLastQ();
      try { history.pushState({ cbiQuiz: 1 }, ""); _cbiHistQuiz = true; } catch(e){}
      return;
    }
    if(document.getElementById("scrResult").classList.contains("active") && ST.viewingFromPanel && ST.panelCode){
      backToCbiPanel();
    }
  });

  // Mobile 1-finger swipe right to previous question (28px edge guard + touchcancel)
  (function bindCbiSwipe(){
    var sx = 0, sy = 0, tracking = false;
    document.addEventListener("touchstart", function(e){
      var x0 = (e.touches && e.touches.length === 1) ? e.touches[0].clientX : -1;
      if(e.touches && e.touches.length === 1 && x0 >= 28 && x0 <= window.innerWidth - 28){
        tracking = true; sx = x0; sy = e.touches[0].clientY;
      } else { tracking = false; }
    }, {passive:true});
    document.addEventListener("touchcancel", function(){ tracking = false; }, {passive:true});
    document.addEventListener("touchend", function(e){
      if(!tracking) return;
      tracking = false;
      if(!document.getElementById("scrRun").classList.contains("active") || !e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = Math.abs(e.changedTouches[0].clientY - sy);
      if(dx > 65 && dy < 55 && ST.idx > 0) prevQ();
    }, {passive:true});
  })();

  function showScreen(id){
    ["scrIntro","scrRun","scrFinish","scrReceipt","scrResult","scrTeamB2B","scrPanel"].forEach(function(s){
      var el = document.getElementById(s);
      if(el) el.classList.toggle("active", s===id);
    });
    document.body.classList.remove("boot-hide");
    document.body.classList.toggle("quiz-mode", id === "scrRun");
    document.body.classList.toggle("report-mode", id === "scrResult" || id === "scrTeamB2B");
    document.body.classList.toggle("panel-mode", id === "scrPanel");
    if(id !== "scrRun"){
      var hc = document.getElementById("headerCounter");
      if(hc) hc.textContent = "";
    }
    var pbw = document.getElementById("panelBackWrap");
    if(pbw) pbw.style.display = (id === "scrResult" && ST.viewingFromPanel) ? "block" : "none";
    var bb = document.getElementById("b2bBackBtn");
    if(bb) bb.textContent = ST.panelCode ? "← Volver al panel del estudio" : "← Volver al test individual";
    window._cbiReturnFromB2b = function(){ if(ST.panelCode){ showScreen("scrPanel"); } else { switchCbiAppTab("ind"); } };
    syncThemeColorMeta();
    window.scrollTo({top:0, behavior:"instant"});
  }

  window.pauseCbiQuiz = function(fromPop){
    saveCbiProgress();
    if(_cbiHistQuiz){
      _cbiHistQuiz = false;
      if(!fromPop && history.state && history.state.cbiQuiz){
        _cbiHistIgn = true;
        try { history.back(); } catch(e){ _cbiHistIgn = false; }
      }
    }
    showScreen("scrIntro");
    syncSavedHint();
    if(!fromPop) showToast("Avance guardado en este dispositivo");
  };

  window.onCbiConsentChange = function(chk){
    var box = document.getElementById("consentBox");
    if(box) box.classList.remove("need");
    ST.consentAccepted = Boolean(chk && chk.checked);
    if(ST.consentAccepted){
      ST.consentTs = Math.floor(Date.now() / 1000);
      var jur = (ST.studyMeta && ST.studyMeta.jurisdiction) || (document.getElementById("selCountry") && document.getElementById("selCountry").value) || "INT";
      ST.consentVer = window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : ("2.0-" + jur);
      var cbN = document.getElementById("chkNormConsent");
      if (cbN && !cbN.dataset.userTouched) {
        cbN.checked = !ST.studyCode || Boolean(ST.studyMeta && ST.studyMeta.norm_opt_in);
      }
    }
  };

  window.openCbiConsentSheet = function(){
    if(window.BivecConsent){
      var st = ST.studyMeta || {};
      window.BivecConsent.openFullSheet({
        title: st.title || "Test de Burnout Laboral (CBI-19)",
        institution: st.institution || "",
        purpose: st.purpose || "organizaciones",
        jurisdiction: st.jurisdiction || (document.getElementById("selCountry") && document.getElementById("selCountry").value) || "INT",
        instrument_id: "cbi-19-es-1.0",
        partner_instrument_id: st.next_instrument_id || "",
        ceish_ref: st.ceish_ref || "",
        ethics_contact: st.ethics_contact || "",
        is_clinical: false
      });
    }
  };

  function setProg(pct){
    var b = document.getElementById("topBar");
    if(b) b.style.width = Math.max(0, Math.min(100, pct)) + "%";
  }
  function rhu1(x){ return Math.floor(x * 10 + 0.5 + 1e-12) / 10; }
  function fmt1(x){ return x===null ? "NA" : x.toFixed(1).replace(".", ","); }
  function bandInfo(v){
    if(v===null) return {lbl:"No computable (<50 %)", cls:"p-na", level:"na"};
    if(v>=100) return {lbl:"Severo / Extremo (100)", cls:"p-high", level:"severe"};
    if(v>=75) return {lbl:"Alto · prioridad (≥ 75)", cls:"p-high", level:"high"};
    if(v>=50) return {lbl:"Moderado · riesgo (≥ 50)", cls:"p-mod", level:"moderate"};
    return {lbl:"Bajo (< 50)", cls:"p-low", level:"low"};
  }

  window.setCbiMode = function(inc){
    ST.includeClient = Boolean(inc);
    document.getElementById("btnMode19").classList.toggle("active", ST.includeClient);
    document.getElementById("btnMode13").classList.toggle("active", !ST.includeClient);
    var tnw = document.getElementById("targetNounWrap");
    if(tnw) tnw.style.display = ST.includeClient ? "block" : "none";
    var mq = document.getElementById("metaQCount");
    if(mq) mq.textContent = ST.includeClient ? "19 preguntas" : "13 preguntas";
  };
  window.pickEdu = function(val, btn){
    ST.edu = (ST.edu === val) ? "" : val;
    document.querySelectorAll(".edu-btn").forEach(function(b){ b.classList.toggle("active", b.dataset.edu === ST.edu); });
  };
  window.pickRegister = function(regCode, btn){
    ST.register = regCode || "tu";
    document.querySelectorAll(".reg-btn").forEach(function(b){ b.classList.toggle("active", b.dataset.reg === ST.register); });
    var regMeta = window.BivecCbiV2 && window.BivecCbiV2.REGISTERS[ST.register];
    var noteEl = document.getElementById("regItcNote");
    if(noteEl && regMeta) noteEl.textContent = regMeta.itcNote;
  };
  window.pickCbiPurpose = function(btn){
    document.querySelectorAll("#purposePills .pill-btn").forEach(function(b){ b.classList.remove("active"); });
    btn.classList.add("active");
    ST.groupPurpose = btn.dataset.val || "organizaciones";
  };
  window.toggleCbiModePanel = function(kind){
    var one = document.getElementById("onePanel"), grp = document.getElementById("groupPanel");
    if(!one || !grp) return;
    if(kind === "one"){
      grp.classList.remove("open");
      one.classList.toggle("open");
      if(one.classList.contains("open")) one.scrollIntoView({behavior:"smooth", block:"nearest"});
    } else {
      one.classList.remove("open");
      grp.classList.toggle("open");
      if(grp.classList.contains("open")) grp.scrollIntoView({behavior:"smooth", block:"nearest"});
    }
  };
  function copyTextSafe(txt, btn, okLbl){
    if(!txt) return;
    var done = function(){
      if(btn){
        var o = btn.dataset.origTxt || btn.textContent;
        btn.dataset.origTxt = o;
        btn.textContent = okLbl || "✓ Copiado";
        clearTimeout(btn._cpT);
        btn._cpT = setTimeout(function(){ btn.textContent = o; }, 1600);
      }
      showToast(okLbl || "Enlace copiado");
    };
    var fallback = function(){
      try {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy");
        ta.remove(); done();
      } catch(e){ showToast("No se pudo copiar automáticamente.", true); }
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else { fallback(); }
  }
  window.copyCbiText = function(btn){ copyTextSafe(btn && btn.dataset ? btn.dataset.copyUrl : "", btn, "✓ Copiado"); };
  window.copyCbiElem = function(id, btn){
    var el = document.getElementById(id);
    if(!el || !el.textContent) return;
    copyTextSafe(el.textContent.trim(), btn, "✓ Copiado");
  };

  // Inline 1-on-1 & Group Study Creator (connected to /app/ & D1)
  function getCbiGuestStudies(){
    try { var a = JSON.parse(localStorage.getItem(K_GUEST_CBI) || "[]"); return Array.isArray(a) ? a : []; } catch(e){ return []; }
  }
  function saveCbiGuestStudy(obj){
    try {
      var list = getCbiGuestStudies().filter(function(x){ return x.code !== obj.code; });
      list.unshift(obj);
      localStorage.setItem(K_GUEST_CBI, JSON.stringify(list.slice(0, 15)));
    } catch(e){}
  }
  function renderCbiGuestStudiesBox(){
    var box = document.getElementById("guestStudiesBox");
    if(!box || ST.studyCode || ST.panelCode || getSessTok()){ if(box) box.style.display = "none"; return; }
    var list = getCbiGuestStudies();
    if(!list.length){ box.style.display = "none"; return; }
    box.style.display = "block";
    box.innerHTML = '<div style="font-weight:600;color:var(--ink);margin-bottom:0.4rem;">Evaluaciones recientes en este dispositivo:</div>'
      + list.slice(0, 5).map(function(g){
          var href = "/test-burnout-cbi/?panel=" + encodeURIComponent(g.code) + "#key=" + encodeURIComponent(g.adminKey);
          return '<div class="guest-row"><span><strong>' + _escH(g.title || g.code) + '</strong> <small style="color:var(--muted);">(' + _escH(g.code) + ')</small></span><a class="btn btn-ghost btn-sm" href="' + _escH(href) + '">Abrir panel →</a></div>';
        }).join("");
  }

  window.createCbiStudy = async function(isOne){
    var errEl = document.getElementById(isOne ? "oneErr" : "groupErr");
    var btn = document.getElementById(isOne ? "btnCreateOne" : "btnCreateStudy");
    if(errEl) errEl.textContent = "";
    var rawName = ((document.getElementById(isOne ? "oneAliasInput" : "groupCodeInput")||{}).value || "").trim();
    if(rawName.length < 2){ if(errEl) errEl.textContent = isOne ? "Escribe un alias o código (mín. 2 caracteres)." : "Escribe un nombre o código para el grupo."; return; }
    var org = ((document.getElementById(isOne ? "oneClinicInput" : "groupInstInput")||{}).value || "").trim().slice(0, 90);
    var slug = rawName.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0, 18) || "CBI";
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    var code = isOne ? ("IND-" + slug.slice(0, 12) + "-" + rnd) : (slug + "-" + rnd);
    var showRes = isOne ? false : Boolean(document.getElementById("chkGroupShowRes") && document.getElementById("chkGroupShowRes").checked);
    var jur = (document.getElementById("selCountry") && document.getElementById("selCountry").value) || "INT";
    var tok = getSessTok();
    var hdrs = { "Content-Type": "application/json" };
    if(tok) hdrs["Authorization"] = "Bearer " + tok;
    if(btn){ btn.disabled = true; btn.textContent = "Generando enlace..."; }
    try {
      var r = await fetch(API_BASE + "/api/studies", {
        method: "POST", headers: hdrs,
        body: JSON.stringify({
          code: code, title: isOne ? ("Burnout · " + rawName) : rawName,
          institution: org, purpose: isOne ? "organizaciones" : ST.groupPurpose,
          show_results: showRes, instrument_id: "cbi-19-es-1.0", jurisdiction: jur
        })
      });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.code) throw new Error(d.error || "No se pudo crear el estudio.");
      if(!tok && d.admin_key) saveCbiGuestStudy({ code: d.code, adminKey: d.admin_key, title: d.title || rawName });
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e){}
      var base = location.origin + "/test-burnout-cbi/";
      var partUrl = base + "?estudio=" + encodeURIComponent(d.code) + (isOne ? ("&pid=" + encodeURIComponent(rawName.slice(0, 24))) : "");
      var panelUrl = base + "?panel=" + encodeURIComponent(d.code) + (!tok && d.admin_key ? ("#key=" + encodeURIComponent(d.admin_key)) : "");
      document.getElementById("onePanel").classList.remove("open");
      document.getElementById("groupPanel").classList.remove("open");
      var out = document.getElementById("shareOut");
      out.style.display = "block";
      document.getElementById("sharePublicTitle").textContent = isOne ? "1. Enlace para esta persona:" : "1. Enlace público para compartir con tu equipo:";
      document.getElementById("shareUrlText").textContent = partUrl;
      var dirBtn = document.getElementById("openDirectLink");
      dirBtn.style.display = isOne ? "inline-flex" : "none";
      dirBtn.href = partUrl + "&directo=1";
      document.getElementById("waPartLink").href = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace para responder el Test de Burnout Laboral CBI-19 (3 min, confidencial y sin datos personales): " + partUrl);
      document.getElementById("openPanelLink").href = panelUrl;
      document.getElementById("panelUrlText").textContent = panelUrl;
      var cl = document.getElementById("claimSuiteLink"), sn = document.getElementById("shareSuiteNote"), bk = document.getElementById("guestKeyBackup");
      if(tok){
        cl.href = "../app/"; cl.textContent = "✓ Ver en Mi cuenta";
        sn.textContent = "Esta evaluación quedó guardada automáticamente en tu cuenta BIVEC.";
        bk.style.display = "none";
      } else {
        cl.href = "../app/?mode=register&claim=" + encodeURIComponent(d.code) + (d.admin_key ? ("#key=" + encodeURIComponent(d.admin_key)) : "");
        cl.textContent = "Guardar en mi cuenta";
        bk.style.display = "block";
      }
      renderCbiGuestStudiesBox();
      out.scrollIntoView({behavior:"smooth", block:"nearest"});
    } catch(e){
      if(errEl) errEl.textContent = e.message || "Error al generar enlace.";
    } finally {
      if(btn){ btn.disabled = false; btn.textContent = isOne ? "Generar enlace para esta persona" : "Crear estudio grupal y generar enlaces"; }
    }
  };

  function hydrateCountryFromGeo(){
    var sel = document.getElementById("selCountry");
    if(!sel) return;
    var savedJur = "";
    try { savedJur = (localStorage.getItem("bivec:jurisdiction") || "").trim().toUpperCase(); } catch(e){}
    if(savedJur && sel.querySelector('option[value="' + savedJur + '"]')){ sel.value = savedJur; return; }
    fetch(API_BASE + "/api/geo").then(function(r){ return r.ok ? r.json() : null; }).then(function(g){
      var iso = String(g && g.country_iso || "").toUpperCase();
      if(iso && sel.querySelector('option[value="' + iso + '"]')) sel.value = iso;
    }).catch(function(){});
  }

  // Parse URL params (?estudio=CODE, ?panel=CODE, ?proto=ID, ?directo=1, ?vista=equipo)
  (function initParams(){
    try {
      initQuizTheme();
      var sp = new URLSearchParams(location.search);
      var pnl = (sp.get("panel") || "").trim().toUpperCase();
      var est = (sp.get("estudio") || sp.get("study") || "").trim().toUpperCase();
      var pidQ = (sp.get("pid") || "").trim();
      ST.panelProto = parseInt(sp.get("proto") || "0", 10) || 0;
      ST.directMode = sp.get("directo") === "1" || sp.get("applyHere") === "1";

      if(pnl){
        ST.panelCode = pnl;
        var sb = document.getElementById("studyBadge");
        if(sb){ sb.style.display = "inline-flex"; sb.textContent = pnl; }
        var hashKey = (location.hash.match(/key=([^&]+)/) || [])[1] || sp.get("key") || "";
        if(hashKey){
          ST.panelKey = decodeURIComponent(hashKey);
          try { sessionStorage.setItem("cbi_key_" + pnl, ST.panelKey); } catch(e){}
          if(location.hash && /key=/.test(location.hash)){
            try { history.replaceState(null, "", location.pathname + location.search); } catch(e){}
          }
        } else {
          try { ST.panelKey = sessionStorage.getItem("cbi_key_" + pnl) || ""; } catch(e){}
        }
        window.addEventListener("DOMContentLoaded", function(){ hydrateCountryFromGeo(); loadCbiEvaluatorPanel(); });
        return;
      }

      if(ST.directMode) document.getElementById("proWrap").style.display = "block";
      if(est){
        ST.studyCode = est;
        var sb2 = document.getElementById("studyBadge");
        if(sb2){ sb2.style.display = "inline-flex"; sb2.textContent = est; }
        ["btnOneToggle","btnGroupToggle","startFoot"].forEach(function(id){ var x = document.getElementById(id); if(x) x.style.display = "none"; });
        var ie = document.getElementById("inviteEyebrow");
        if(ie){ ie.style.display = "inline-flex"; ie.textContent = "Evaluación confidencial · 0 datos personales"; }
        var bl = document.getElementById("btnStartLbl");
        if(bl) bl.textContent = "Comenzar evaluación";
        document.getElementById("studyCodeWrap").style.display = "block";
        if(pidQ){ var pInp = document.getElementById("inpPartCode"); if(pInp) pInp.value = pidQ.slice(0, 32); }
        try {
          var bc = JSON.parse(sessionStorage.getItem("bivec:bat_cons_" + est) || "null");
          if(bc && bc.ts && (Date.now() - Number(bc.at || 0)) < 3600000){
            var chk0 = document.getElementById("chkConsent");
            if(chk0){ chk0.checked = true; ST.consentTs = bc.ts; ST.consentVer = bc.ver || ""; }
          }
        } catch(e){}
        var b = document.getElementById("studyBanner");
        b.classList.add("show");
        b.innerHTML = "<strong>Modo evaluación grupal activo:</strong> Estudio <code>" + _escH(est) + "</code>. Tus respuestas se enviarán de forma anónima (0 PII).";
        fetch(API_BASE + "/api/studies/" + encodeURIComponent(est) + "/meta").then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
          if(d && d.found){
            ST.studyMeta = d;
            var titleSafe = _escH(d.title || est);
            document.getElementById("startTitle").textContent = d.title || ("Evaluación " + est);
            b.innerHTML = "<strong>Estudio activo:</strong> " + titleSafe + (d.institution ? (" · " + _escH(d.institution)) : "") + " (código <code>" + _escH(est) + "</code> · arquitectura 0 PII).";
            if(d.is_open === false || d.is_open === 0){
              b.innerHTML += " <strong style='color:#991B1B;'>· Este enlace ya cerró la recepción de respuestas.</strong>";
              var bs = document.getElementById("btnStart");
              if(bs){ bs.disabled = true; document.getElementById("btnStartLbl").textContent = "Enlace cerrado"; }
            }
          }
          document.body.classList.remove("boot-hide");
        }).catch(function(){ document.body.classList.remove("boot-hide"); });
      }
      window.addEventListener("DOMContentLoaded", function(){
        hydrateCountryFromGeo();
        syncSavedHint();
        renderCbiGuestStudiesBox();
        var sp2 = new URLSearchParams(location.search);
        var vista = (sp2.get("vista") || sp2.get("tab") || "").toLowerCase();
        var modo = (sp2.get("modo") || "").toLowerCase();
        if(!ST.panelCode && !ST.studyCode){
          if(vista === "equipo" || vista === "b2b" || vista === "empresa") switchCbiAppTab("b2b", true);
          else if(modo === "1a1" || modo === "uno") toggleCbiModePanel("one");
          else if(modo === "grupo" || modo === "tesis") toggleCbiModePanel("group");
          else {
            try {
              var prevC = JSON.parse(sessionStorage.getItem(K_CBI_LAST_REP) || "null");
              if(prevC && prevC.res && prevC.ts && (Date.now() - Number(prevC.ts)) < 7200000){
                ST.lastRes = prevC.res;
                ST.answers = prevC.answers || {};
                ST.includeClient = prevC.includeClient !== false;
                ST.targetNoun = prevC.targetNoun || "clientes o usuarios";
                ST.register = prevC.register || "tu";
                ST.includeJdr = Boolean(prevC.includeJdr);
                ST.jdrAnswers = prevC.jdrAnswers || {};
                ST.sgicObj = prevC.sgicObj || null;
                ST.orgContext = prevC.orgContext || null;
                renderCbiResultCards(ST.lastRes, prevC.country || "INT", { subline: prevC.subline || "" });
                setProg(100);
                showScreen("scrResult");
                drawChart(ST.lastRes);
              }
            } catch(_){}
          }
        }
        document.body.classList.remove("boot-hide");
      });
    } catch(e){ document.body.classList.remove("boot-hide"); }
  })();

  window.startTest = function(){
    var saved = loadCbiProgress();
    var hasSaved = Boolean(saved && saved.answers && Object.keys(saved.answers).length > 0);
    var chk = document.getElementById("chkConsent");
    var hasSavedConsent = Boolean(hasSaved && (saved.consentAccepted || ST.consentAccepted));
    if(hasSavedConsent && chk && !chk.checked) chk.checked = true;
    if(!hasSavedConsent && chk && !chk.checked){
      var cb = document.getElementById("consentBox");
      if(cb){ cb.classList.add("need"); cb.scrollIntoView({behavior:"smooth", block:"center"}); }
      chk.focus();
      showToast("Marca la casilla de consentimiento informado para empezar.", true);
      return;
    }
    ST.consentAccepted = true;
    if (chk && chk.checked) window.onCbiConsentChange(chk);
    if(!ST.consentTs){
      ST.consentTs = (saved && saved.consentTs) || Math.floor(Date.now() / 1000);
      var jur = (ST.studyMeta && ST.studyMeta.jurisdiction) || (document.getElementById("selCountry") && document.getElementById("selCountry").value) || "INT";
      ST.consentVer = (saved && saved.consentVer) || (window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : ("2.0-" + jur));
    }

    ST.includeJdr = Boolean(document.getElementById("chkIncludeJdr") && document.getElementById("chkIncludeJdr").checked);
    if(hasSaved){
      ST.includeClient = saved.includeClient !== false;
      ST.targetNoun = saved.targetNoun || document.getElementById("selTargetNoun").value || "clientes o usuarios";
      ST.register = saved.register || ST.register || "tu";
      ST.includeJdr = Boolean(saved.includeJdr);
      ST.jdrAnswers = (saved.jdrAnswers && typeof saved.jdrAnswers === "object") ? saved.jdrAnswers : {};
      ST.answers = saved.answers || {};
      ST.para = saved.para || {};
      ST.tabBlurs = Number(saved.tabBlurs || 0);
      var sAt = Number(saved.startedAt || 0);
      ST.startedAt = (sAt > 1700000000000 && sAt <= Date.now()) ? sAt : Date.now();
      ST.subId = saved.subId || ("cbi_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2,8));
      ST.idx = Number(saved.idx || 0);
    } else {
      ST.targetNoun = document.getElementById("selTargetNoun").value || "clientes o usuarios";
      ST.idx = 0; ST.answers = {}; ST.jdrAnswers = {}; ST.para = {}; ST.tabBlurs = 0; ST.curItemBlurs = 0;
      ST.fastStreak = 0; ST.speedNudgeCount = 0; ST.speedLastNudgeIdx = -10; ST.speedModalOpen = false;
      ST.startedAt = Date.now();
      ST.subId = "cbi_" + (ST.studyCode ? (ST.studyCode + "_") : "") + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2,8);
    }
    var regMap = window.BivecCbiV2 && window.BivecCbiV2.REGISTERS[ST.register];
    if(regMap && regMap.items){
      ITEMS_BASE.forEach(function(it){ if(regMap.items[it.id]) it.t = regMap.items[it.id]; });
    }
    ST.activeItems = ITEMS_BASE.filter(function(it){ return ST.includeClient || it.sub !== "CB"; }).map(function(it){
      return Object.assign({}, it, {
        subLbl: it.subLbl.replace("{N}", ST.targetNoun),
        t: it.t.replace("{N}", ST.targetNoun)
      });
    });
    if(ST.idx >= ST.activeItems.length) ST.idx = ST.activeItems.length - 1;

    // Render JD-R optional block on finish
    var jWrap = document.getElementById("jdrFinishWrap");
    var jHost = document.getElementById("jdrQuestionsHost");
    if(jWrap && jHost && window.BivecCbiV2){
      jWrap.style.display = ST.includeJdr ? "block" : "none";
      if(ST.includeJdr){
        var labels5 = ["Muy desac.", "Desac.", "Neutral", "De ac.", "Muy de ac."];
        jHost.innerHTML = window.BivecCbiV2.JDR_DRIVERS.map(function(d, idx){
          var savedV = ST.jdrAnswers && ST.jdrAnswers[d.id] != null ? Number(ST.jdrAnswers[d.id]) : null;
          return '<div class="jdr-item-row"><div style="font-size:0.83rem;font-weight:600;color:#0F172A;">' + (idx+1) + '. ' + d.text + '</div>'
            + '<div class="jdr-scale-legend">1 = Muy en desacuerdo · 5 = Muy de acuerdo</div>'
            + '<div class="jdr-scale-5">'
            + labels5.map(function(lb, vi){
                var num = vi + 1;
                var act = savedV === num ? " active" : "";
                return '<button type="button" class="jdr-opt'+act+'" data-jdr="'+d.id+'" data-v="'+num+'" aria-label="'+num+' '+lb+'" onclick="pickJdr(this.dataset.jdr,'+num+',this)">' + num + '<span class="jdr-lbl-txt"> · ' + lb + '</span></button>';
              }).join("")
            + '</div></div>';
        }).join("");
      }
    }

    if(!_cbiHistQuiz){
      try { history.pushState({ cbiQuiz: 1 }, ""); _cbiHistQuiz = true; } catch(e){}
    }
    ST.viewingFromPanel = false;
    showScreen("scrRun");
    renderQ();
  };

  function openCbiSpeedModal(){
    ST.speedModalOpen = true;
    ST.speedNudgeCount++;
    ST.speedLastNudgeIdx = ST.idx;
    ST.fastStreak = 0;
    ST.pendingAdvanceAfterSpeed = true;
    var modal = document.getElementById("speedModal");
    var btn = document.getElementById("speedModalBtn");
    if(btn){ btn.disabled = true; btn.textContent = "Espera un momento..."; }
    if(modal) modal.classList.add("open");
    clearTimeout(ST.speedBtnTimer);
    ST.speedBtnTimer = setTimeout(function(){
      if(btn){ btn.disabled = false; btn.textContent = "Continuar con calma"; }
    }, 2500);
  }
  window.closeCbiSpeedModal = function(){
    var btn = document.getElementById("speedModalBtn");
    if(btn && btn.disabled) return;
    ST.speedModalOpen = false;
    var modal = document.getElementById("speedModal");
    if(modal) modal.classList.remove("open");
    if(ST.pendingAdvanceAfterSpeed){
      ST.pendingAdvanceAfterSpeed = false;
      advanceCbiAfterPick();
    }
  };
  function advanceCbiAfterPick(){
    if(ST.idx + 1 < ST.activeItems.length){ ST.idx++; saveCbiProgress(); renderQ(); }
    else { setProg(95); saveCbiProgress(); showScreen("scrFinish"); }
  }

  function renderQ(){
    var it = ST.activeItems[ST.idx];
    document.getElementById("qSubBadge").textContent = it.subLbl;
    document.getElementById("headerCounter").textContent = (ST.idx + 1) + " / " + ST.activeItems.length;
    document.getElementById("qAnchorTag").textContent = it.anc === "int"
      ? "Intensidad (Muy bajo a Muy alto grado)"
      : "Frecuencia (Nunca a Siempre)";
    document.getElementById("qText").textContent = it.t;
    var qg = document.getElementById("qGuide");
    if(qg && ST.idx >= 3) qg.classList.add("is-collapsed");
    var sh = document.getElementById("swipeHint");
    if(sh) sh.style.opacity = ST.idx > 0 ? "1" : "0";
    var anchors = it.anc === "int" ? INT_ANCHORS : FREQ_ANCHORS;
    var cur = ST.answers[it.id];
    var box = document.getElementById("qOpts");
    box.innerHTML = anchors.map(function(a, i){
      var sel = (cur === a.v) ? " selected" : "";
      return '<button type="button" class="opt-btn'+sel+'" data-v="'+a.v+'"><span>'+a.l+'</span><span class="opt-k">'+(i+1)+'</span></button>';
    }).join("");
    box.querySelectorAll(".opt-btn").forEach(function(btn){
      btn.addEventListener("click", function(){ pickOption(parseInt(btn.dataset.v, 10), btn); });
    });
    document.getElementById("btnPrevQ").disabled = (ST.idx === 0);
    setProg((ST.idx / ST.activeItems.length) * 90);
    ST.qShownAt = performance.now();
    ST.lockedUntil = ST.qShownAt + 420;
  }

  function pickOption(val, btnEl){
    if(ST.speedModalOpen) return;
    var now = performance.now();
    if(now < ST.lockedUntil) return;
    try { if(navigator.vibrate) navigator.vibrate(8); } catch(e){}
    var it = ST.activeItems[ST.idx];
    var elapsedMs = Math.max(50, Math.round(now - ST.qShownAt));
    var dt50 = Math.max(1, Math.min(12000, Math.round(elapsedMs / 50)));
    var idleFlag = elapsedMs >= 30000 ? 1 : 0;
    if(!ST.para[it.id]) ST.para[it.id] = {t1:dt50, tc:dt50, ch:0, fc:val, bl:ST.curItemBlurs||0, idl:idleFlag};
    else { ST.para[it.id].tc = dt50; ST.para[it.id].ch++; ST.para[it.id].bl = Math.min(15, (ST.para[it.id].bl||0) + (ST.curItemBlurs||0)); if(idleFlag) ST.para[it.id].idl = 1; }
    ST.curItemBlurs = 0;
    ST.answers[it.id] = val;
    saveCbiProgress();
    document.querySelectorAll("#qOpts .opt-btn").forEach(function(b){ b.classList.remove("selected"); });
    if(btnEl) btnEl.classList.add("selected");

    // In-quiz anti-rushing & straightlining speed bump (catches rapid clicks on ALL options 0..4, including inverted wb7)
    var triggerSpeed = false;
    if(ST.speedNudgeCount < 2 && (ST.idx - ST.speedLastNudgeIdx) >= 6 && ST.idx < ST.activeItems.length - 1){
      if(elapsedMs < 900){
        ST.fastStreak++;
        if(ST.fastStreak >= 4) triggerSpeed = true;
      } else {
        ST.fastStreak = 0;
      }
      if(!triggerSpeed && ST.idx >= 9){
        var same10 = true, rts10 = [];
        for(var k = ST.idx - 9; k <= ST.idx; k++){
          var kid = ST.activeItems[k].id;
          if(ST.answers[kid] !== val){ same10 = false; break; }
          if(ST.para[kid]) rts10.push(ST.para[kid].tc * 50);
        }
        if(same10 && rts10.length >= 8){
          rts10.sort(function(a,b){ return a-b; });
          if(rts10[Math.floor(rts10.length/2)] < 1600) triggerSpeed = true;
        }
      }
    }
    if(triggerSpeed){ openCbiSpeedModal(); return; }

    ST.lockedUntil = now + 420;
    var qOptsEl = document.getElementById("qOpts");
    var qTextEl = document.getElementById("qText");
    if(qOptsEl) qOptsEl.classList.add("cooling");
    if(qTextEl) qTextEl.classList.add("fading");
    setTimeout(function(){
      if(qOptsEl) qOptsEl.classList.remove("cooling");
      if(qTextEl) qTextEl.classList.remove("fading");
      advanceCbiAfterPick();
    }, 180);
  }

  window.prevQ = function(){ if(ST.idx > 0 && !ST.speedModalOpen){ ST.idx--; renderQ(); } };
  window.goBackToLastQ = function(){ ST.idx = ST.activeItems.length - 1; showScreen("scrRun"); renderQ(); };

  window.addEventListener("keydown", function(e){
    if(!document.getElementById("scrRun").classList.contains("active") || ST.speedModalOpen) return;
    if(e.key >= "1" && e.key <= "5"){
      var i = parseInt(e.key, 10) - 1;
      var btns = document.querySelectorAll("#qOpts .opt-btn");
      if(btns[i]) pickOption(i, btns[i]);
    } else if(e.key === "ArrowLeft"){
      prevQ();
    }
  });

  function computeLocal(){
    function sub(ids, minK){
      var vals = [];
      ids.forEach(function(id){
        var r = ST.answers[id];
        if(r !== undefined && r !== null){ vals.push(id === "wb7" ? (4 - r) * 25 : r * 25); }
      });
      if(vals.length < minK) return {answered:vals.length, total:ids.length, score:null, band:bandInfo(null)};
      var sum = vals.reduce(function(a,b){ return a+b; }, 0);
      var sc = rhu1(sum / vals.length);
      return {answered:vals.length, total:ids.length, score:sc, band:bandInfo(sc)};
    }
    var pb = sub(["pb1","pb2","pb3","pb4","pb5","pb6"], 3);
    var wb = sub(["wb1","wb2","wb3","wb4","wb5","wb6","wb7"], 4);
    var cb = ST.includeClient
      ? sub(["cb1","cb2","cb3","cb4","cb5","cb6"], 3)
      : {answered:0, total:6, score:null, omitted:true, band:{lbl:"Omitida (sin trato con público)", cls:"p-na", level:"omitted"}};
    var elapsedSec = Math.max(1, Math.round((Date.now() - Number(ST.startedAt || Date.now())) / 1000));
    var rts = Object.keys(ST.para).map(function(k){ return ST.para[k].tc * 50; }).sort(function(a,b){ return a-b; });
    var medRt = rts.length ? rts[Math.floor(rts.length/2)] : 0;
    var fastPct = rts.length ? Math.round((rts.filter(function(x){ return x < 1200; }).length / rts.length) * 100) : 0;
    var orderedAns = ITEMS_BASE.map(function(it){ return ST.answers[it.id]; }).filter(function(v){ return v !== undefined && v !== null; });
    var maxRun = 0, curRun = 0, prevRun = null;
    orderedAns.forEach(function(v){
      if(v === prevRun) curRun++; else { curRun = 1; prevRun = v; }
      if(curRun > maxRun) maxRun = curRun;
    });
    var straightlining = maxRun >= 12;
    var rushed = elapsedSec < 20 || (rts.length >= 10 && fastPct >= 50);
    var qualityFlags = [];
    if(straightlining) qualityFlags.push("Patrón repetitivo (" + maxRun + " respuestas idénticas seguidas, incluido el ítem invertido wb7)");
    if(rushed) qualityFlags.push("Tiempo total o por reactivo muy rápido (" + elapsedSec + " s; " + fastPct + " % < 1,2 s)");
    return {PB:pb, WB:wb, CB:cb, elapsedSec:elapsedSec, medRt:medRt, fastPct:fastPct, longstring:maxRun, straightlining:straightlining, rushed:rushed, qualityFlags:qualityFlags, alertPB75:(pb.score!==null && pb.score>=75)};
  }

  function drawChart(res){
    var cv = document.getElementById("cbiChart");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 720, H = 220;
    cv.width = W * dpr; cv.height = H * dpr;
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
    var padL = 175, padR = 64, padT = 26, padB = 34, chartW = W - padL - padR;
    [0, 25, 50, 75, 100].forEach(function(tick){
      var x = padL + (tick / 100) * chartW;
      ctx.save();
      ctx.beginPath();
      if(tick === 50 || tick === 75) ctx.setLineDash([5, 4]);
      ctx.strokeStyle = tick === 75 ? "#DC2626" : (tick === 50 ? "#D97706" : "#E2E8F0");
      ctx.lineWidth = (tick === 50 || tick === 75) ? 1.5 : 1;
      ctx.moveTo(x, padT - 6); ctx.lineTo(x, H - padB);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#64748B"; ctx.font = "600 12px Inter, Arial, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(String(tick), x, H - 12);
    });
    var rows = [
      {lbl:"PB · Personal", v:res.PB.score},
      {lbl:"WB · Laboral", v:res.WB.score},
      {lbl:"CB · Clientes", v:res.CB.score, omit:res.CB.omitted}
    ];
    rows.forEach(function(row, idx){
      var y = padT + idx * 52 + 8;
      ctx.fillStyle = "#0F172A"; ctx.font = "700 13px Inter, Arial, sans-serif"; ctx.textAlign = "right";
      ctx.fillText(row.lbl, padL - 14, y + 20);
      ctx.fillStyle = "#F1F5F9"; ctx.fillRect(padL, y, chartW, 30);
      if(row.v !== null){
        var col = row.v >= 75 ? "#B91C1C" : (row.v >= 50 ? "#D97706" : "#0F766E");
        ctx.fillStyle = col;
        ctx.fillRect(padL, y, Math.max(2, (row.v / 100) * chartW), 30);
        ctx.fillStyle = "#0F172A"; ctx.font = "700 13px Inter, Arial, sans-serif"; ctx.textAlign = "left";
        ctx.fillText(fmt1(row.v), padL + (row.v / 100) * chartW + 8, y + 20);
      } else {
        ctx.fillStyle = "#64748B"; ctx.font = "600 12px Inter, Arial, sans-serif"; ctx.textAlign = "left";
        ctx.fillText(row.omit ? "Omitida (N/A)" : "NA (<50 %)", padL + 10, y + 20);
      }
    });
  }

  window.finishAndScore = async function(){
    var btn = document.getElementById("btnFinishCalc");
    btn.disabled = true; btn.textContent = "Calculando...";
    var res = computeLocal();
    ST.lastRes = res;
    var country = document.getElementById("selCountry").value || "INT";
    var ageRaw = parseInt(document.getElementById("inpAge").value, 10);
    var age = (Number.isFinite(ageRaw) && ageRaw >= 18 && ageRaw <= 99) ? ageRaw : undefined;
    var sex = document.getElementById("selSex").value || undefined;
    var sector = (document.getElementById("selSector") && document.getElementById("selSector").value) || undefined;
    var wave = (document.getElementById("selWave") && document.getElementById("selWave").value) || undefined;
    var isMinorCbi = Number.isFinite(ageRaw) && ageRaw < 18;
    var normOk = !isMinorCbi && Boolean(document.getElementById("chkNormConsent") && document.getElementById("chkNormConsent").checked);
    var mainChk = document.getElementById("chkConsent");
    ST.lastCountry = country;
    var partCode = (document.getElementById("inpPartCode") && document.getElementById("inpPartCode").value || "").trim().slice(0,32);
    ST.orgContext = {
      area: (document.getElementById("inpOrgArea") && document.getElementById("inpOrgArea").value || "").trim().slice(0,48),
      sede: (document.getElementById("selOrgSede") && document.getElementById("selOrgSede").value || "").trim(),
      tenure: (document.getElementById("selOrgTenure") && document.getElementById("selOrgTenure").value || "").trim()
    };

    var ic = document.getElementById("inpCenter"), ip = document.getElementById("inpProf");
    if(ic && ic.value) document.getElementById("repCenter").value = ic.value;
    if(ip && ip.value) document.getElementById("repEval").value = ip.value;

    var receiptBanner = document.getElementById("receiptBanner");
    receiptBanner.classList.remove("show");
    var errBox = document.getElementById("submitErrBox");
    if(errBox){ errBox.classList.remove("show"); errBox.innerHTML = ""; }
    var studyConsentOk = Boolean(ST.studyCode && (ST.consentAccepted || !mainChk || mainChk.checked));
    var hfOk = false;
    var wScr = window.innerWidth || 1024;
    var receiptCodeOut = "";
    var nextBatHtml = "";
    if(studyConsentOk || normOk){
      try {
        var resp19 = ITEMS_BASE.map(function(it){ return ST.answers[it.id] !== undefined ? ST.answers[it.id] : null; });
        var payload = {
          instrument_version: "cbi-19-es-1.0",
          register_es: ST.register || "tu",
          responses_19: resp19,
          include_client: ST.includeClient,
          target_noun: ST.targetNoun,
          study_code: ST.studyCode || undefined,
          submission_id: ST.subId,
          participant_code: partCode || undefined,
          battery_session_id: getBivecBatterySid() || undefined,
          sgic_hash: (ST.sgicObj && ST.sgicObj.sgic_hash) ? ST.sgicObj.sgic_hash : undefined,
          sgic_loo: (ST.sgicObj && ST.sgicObj.sgic_loo) ? ST.sgicObj.sgic_loo : undefined,
          org_area: ST.orgContext.area || undefined,
          org_sede: ST.orgContext.sede || undefined,
          org_tenure: ST.orgContext.tenure || undefined,
          wave: wave,
          jdr_answers: (ST.includeJdr && Object.keys(ST.jdrAnswers || {}).length)
            ? ["jdr1","jdr2","jdr3","jdr4","jdr5","jdr6"].map(function(k){ return ST.jdrAnswers[k] != null ? Number(ST.jdrAnswers[k]) : null; })
            : undefined,
          country_iso: country,
          age_yr: age,
          sex_code: sex,
          edu_isced: ST.edu || undefined,
          sector_code: sector,
          duration_sec: res.elapsedSec,
          rt_median_ms: res.medRt,
          rt_fast_pct: res.fastPct,
          consent_accepted: Boolean(studyConsentOk || normOk),
          consent_ver: ST.consentVer || ("2.0-" + country),
          consent_ts: ST.consentTs || Math.floor(Date.now() / 1000),
          norm_consent: Boolean(normOk),
          consent_hf: hfOk,
          adult_attested: Boolean(normOk && !isMinorCbi),
          paradata_v1: {
            unit: "q50",
            q_ms: 50,
            blurs: ST.tabBlurs,
            items: ITEMS_BASE.map(function(it, idx){
              var p = ST.para[it.id];
              return p ? [p.t1, p.tc, p.ch, p.fc, idx+1, p.bl||0, p.idl||0] : [0, 0, 0, 0, idx+1, 0, 0];
            }),
            meta: {
              hour_local: new Date().getHours(),
              device_type: wScr <= 640 ? "mobile" : (wScr <= 1024 ? "tablet" : "desktop"),
              input_mode: ST.inputMode,
              education_level: ST.edu || undefined,
              nudge_count: ST.speedNudgeCount || 0
            }
          }
        };
        var r = await fetch(API_BASE + "/api/submit", {
          method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)
        });
        var d = await r.json().catch(function(){ return {}; });
        if(ST.studyCode){
          if(!r.ok || !d.ok){
            if(errBox){
              errBox.classList.add("show");
              errBox.innerHTML = '<strong>No se pudo guardar tu protocolo en el estudio ' + _escH(ST.studyCode) + ':</strong> ' + _escH(d.error || ("Error HTTP " + r.status)) + '. Tus respuestas siguen a salvo en este dispositivo.<div style="margin-top:0.6rem;"><button type="button" class="btn btn-sm" onclick="finishAndScore()">Reintentar envío ahora</button></div>';
            }
            btn.disabled = false; btn.textContent = "Reintentar envío y ver resultados →";
            return;
          }
          clearCbiProgress();
          receiptCodeOut = d.receipt_code || "CB-OK";
          receiptBanner.classList.add("show");
          receiptBanner.innerHTML = "<strong>✓ Protocolo enviado correctamente al estudio " + _escH(ST.studyCode) + ".</strong>" + (d.receipt_code ? " Comprobante 0 PII: <code>" + _escH(d.receipt_code) + "</code>." : "");
          if(ST.studyMeta && ST.studyMeta.next_study_code){
            try {
              sessionStorage.setItem("bivec:bat_cons_" + ST.studyMeta.next_study_code, JSON.stringify({ ver: payload.consent_ver, ts: payload.consent_ts, at: Date.now() }));
            } catch(e){}
            var nInst = ST.studyMeta.next_instrument_id || "bf-es-1.3";
            var nBase = nInst === "bf-es-1.3" ? "/test-big-five-es/" : (nInst === "onet-mini-ip-es-1.0" ? "/test-orientacion-vocacional/" : "/test-phq-gad-es/");
            var nLbl = nInst === "bf-es-1.3" ? "Test de Personalidad Big Five" : (nInst === "onet-mini-ip-es-1.0" ? "Orientación Vocacional (Holland)" : "Depresión y Ansiedad (PHQ-9 / GAD-7)");
            var qNext = "estudio=" + encodeURIComponent(ST.studyMeta.next_study_code) + (partCode ? ("&pid=" + encodeURIComponent(partCode)) : "") + (ST.directMode ? "&directo=1" : "");
            nextBatHtml = '<div style="border:1.5px solid #0F766E;background:#F0FDFA;border-radius:12px;padding:1rem 1.15rem;margin-bottom:0.9rem;"><div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;color:#0F766E;margin-bottom:0.25rem;">Parte 1 de 2 completada</div><div style="font-size:0.88rem;color:#0F172A;margin-bottom:0.7rem;">Falta el segundo cuestionario vinculado: <strong>' + _escH(nLbl) + '</strong>.</div><a class="btn btn-sm" href="' + _escH(nBase + "?" + qNext) + '">Continuar a la Parte 2 →</a></div>';
          }
        } else if(r.ok && d.ok){
          clearCbiProgress();
        }
      } catch(e){
        if(ST.studyCode){
          if(errBox){
            errBox.classList.add("show");
            errBox.innerHTML = '<strong>Sin conexión con el servidor:</strong> no se pudo registrar tu evaluación en el estudio ' + _escH(ST.studyCode) + '. Revisa tu internet y reintenta; tus respuestas siguen guardadas.<div style="margin-top:0.6rem;"><button type="button" class="btn btn-sm" onclick="finishAndScore()">Reintentar envío ahora</button></div>';
          }
          btn.disabled = false; btn.textContent = "Reintentar envío y ver resultados →";
          return;
        }
      }
    } else {
      clearCbiProgress();
    }

    if (window.BivecLatamContext) {
      window.BivecLatamContext.renderPersonalNote("bivecLatamPersonalNote");
      if (normOk && !isMinorCbi) {
        window.BivecLatamContext.submit({
          instrument: "cbi-19",
          primaryScore: res.pb != null ? res.pb : null,
          secondaryScore: res.wb != null ? res.wb : null,
          severityBand: res.pb >= 75 ? "high" : (res.pb >= 50 ? "moderate" : "low"),
          item9Positive: false,
          countryIso: country,
          ageYr: age,
          sexCode: sex,
          isMinor: isMinorCbi,
          consent: Boolean(normOk)
        });
      }
    }

    // Blind study (show_results === false): show calm confirmation receipt + optional PB >= 75 helpline ONLY
    var isBlindStudy = Boolean(ST.studyCode && ST.studyMeta && (ST.studyMeta.show_results === false || ST.studyMeta.show_results === 0));
    if(isBlindStudy){
      var recEl = document.getElementById("scrReceipt");
      var hlBlind = res.alertPB75 ? (HELPLINES.find(function(x){ return x.iso === country; }) || null) : null;
      var safetyBlind = res.alertPB75
        ? '<div class="safety-box" style="margin-top:1rem;"><h3>Aviso preventivo de cuidado emocional</h3><p>Algunas de tus respuestas sugieren agotamiento personal elevado. Recuerda que existen canales gratuitos y confidenciales de orientación profesional:</p>'
          + (hlBlind
              ? '<a class="help-pill" href="tel:' + hlBlind.t + '">' + PHONE_SVG + ' <span>' + _escH(hlBlind.c) + ': ' + _escH(hlBlind.n) + ' · ' + _escH(hlBlind.p) + ' · Urgencias ' + _escH(hlBlind.e) + '</span></a>'
              : '<a class="help-pill" href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">' + PHONE_SVG + ' <span>Directorio gratuito internacional (Find A Helpline) · Emergencias 911 / 112</span></a>')
          + '</div>'
        : '';
      var hasOwnerDir = ST.directMode && !nextBatHtml && Boolean(getSessTok() || ST.panelKey);
      var dirPanelHref = "/test-burnout-cbi/?panel=" + encodeURIComponent(ST.studyCode) + (ST.panelKey && !getSessTok() ? ("#key=" + encodeURIComponent(ST.panelKey)) : "");
      var isAcadCbi = !res.alertPB75 && !hasOwnerDir && !nextBatHtml && /^(investigaci|tesis|educaci|academ|docenc)/i.test(String((ST.studyMeta && ST.studyMeta.purpose) || ""));
      recEl.innerHTML = '<div class="rep-card" style="border-top:4px solid #0F766E;">'
        + '<div class="eyebrow"><span class="eyebrow-dot"></span> EVALUACIÓN REGISTRADA · ANÓNIMO</div>'
        + '<h2 style="margin:0 0 0.45rem;font-size:1.35rem;">¡Gracias por completar la evaluación!</h2>'
        + '<p style="font-size:0.88rem;color:var(--muted);margin:0 0 0.85rem;">Tus respuestas fueron enviadas de forma confidencial y anónima para <strong>' + _escH((ST.studyMeta && ST.studyMeta.title) || ST.studyCode) + '</strong>. Los resultados serán revisados por la persona responsable.</p>'
        + '<div style="font-family:ui-monospace,Consolas,monospace;font-size:1.25rem;font-weight:700;color:var(--accent);background:var(--subtle);padding:0.45rem 0.85rem;border-radius:8px;display:inline-block;margin-bottom:0.85rem;">' + _escH(receiptCodeOut || "CB-OK") + '</div>'
        + nextBatHtml
        + safetyBlind
        + '<div class="btn-row" style="margin-top:0.85rem;">'
        + '<button type="button" class="btn btn-soft btn-sm" data-copy-url="' + _escH("Comprobante CBI-19 BIVEC · Estudio " + ST.studyCode + " · " + (receiptCodeOut || "CB-OK")) + '" onclick="copyCbiText(this)">Copiar comprobante</button>'
        + (hasOwnerDir ? '<a class="btn btn-sm" href="' + _escH(dirPanelHref) + '">Abrir informe en mi panel →</a><a class="btn btn-ghost btn-sm" href="../app/" rel="nofollow">Volver a Mi cuenta</a>' : '')
        + '</div>'
        + (isAcadCbi ? '<p style="margin:0.95rem 0 0;padding-top:0.75rem;border-top:1px solid var(--line);font-size:0.78rem;color:var(--muted);text-align:center;">¿Harás tu tesis pronto? Aplica tests validados gratis y baja tablas Word APA 7 en <a href="../tesis/" style="color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;">somosbivec.com/tesis →</a></p>' : '')
        + '</div>';
      setProg(100);
      showScreen("scrReceipt");
      btn.disabled = false; btn.textContent = "Ver mis resultados ahora →";
      return;
    }

    var batBox = document.getElementById("batteryNextBox");
    if(batBox){ batBox.style.display = nextBatHtml ? "block" : "none"; batBox.innerHTML = nextBatHtml; }
    var nowStr = new Date().toLocaleDateString("es-ES", {year:"numeric",month:"long",day:"numeric"});
    var regLbl = (window.BivecCbiV2 && window.BivecCbiV2.REGISTERS[ST.register]) ? window.BivecCbiV2.REGISTERS[ST.register].label : "Tú (Molinero Ruiz, 2013)";
    var subLineTxt = "Evaluación completada el " + nowStr + " en " + res.elapsedSec + " s · Registro: " + regLbl + " · 3 subescalas independientes.";
    renderCbiResultCards(res, country, {
      subline: subLineTxt,
      keepReceipt: Boolean(ST.studyCode),
      keepBatteryNext: Boolean(nextBatHtml)
    });
    if(!ST.studyCode && !ST.panelCode){
      try {
        sessionStorage.setItem(K_CBI_LAST_REP, JSON.stringify({
          res: res, answers: ST.answers, includeClient: ST.includeClient, targetNoun: ST.targetNoun,
          register: ST.register, includeJdr: ST.includeJdr, jdrAnswers: ST.jdrAnswers,
          sgicObj: ST.sgicObj, orgContext: ST.orgContext, country: country, subline: subLineTxt, ts: Date.now()
        }));
      } catch(_){}
    }
    setProg(100);
    showScreen("scrResult");
    drawChart(res);
    btn.disabled = false; btn.textContent = "Ver mis resultados ahora →";
  };

  function renderCbiResultCards(res, country, opts){
    opts = opts || {};
    if(!opts.keepReceipt){
      var rb = document.getElementById("receiptBanner");
      if(rb){ rb.classList.remove("show"); rb.innerHTML = ""; }
    }
    if(!opts.keepBatteryNext){
      var bn = document.getElementById("batteryNextBox");
      if(bn){ bn.style.display = "none"; bn.innerHTML = ""; }
    }
    if(!opts.fromPanel){
      var bs = document.getElementById("resBatterySlot");
      if(bs) bs.innerHTML = "";
    }
    document.getElementById("outPB").textContent = fmt1(res.PB.score);
    document.getElementById("badgePB").innerHTML = '<span class="pill '+res.PB.band.cls+'">'+res.PB.band.lbl+'</span>';
    document.getElementById("metaPB").textContent = res.PB.answered + " / 6 ítems respondidos";

    document.getElementById("outWB").textContent = fmt1(res.WB.score);
    document.getElementById("badgeWB").innerHTML = '<span class="pill '+res.WB.band.cls+'">'+res.WB.band.lbl+'</span>';
    document.getElementById("metaWB").textContent = res.WB.answered + " / 7 ítems (wb7 invertido)";

    document.getElementById("outCB").textContent = res.CB.omitted ? "N/A" : fmt1(res.CB.score);
    document.getElementById("badgeCB").innerHTML = '<span class="pill '+res.CB.band.cls+'">'+res.CB.band.lbl+'</span>';
    document.getElementById("metaCB").textContent = res.CB.omitted ? "Subescala omitida por el puesto" : (res.CB.answered + " / 6 ítems (" + ST.targetNoun + ")");

    if(opts.subline) document.getElementById("resSubline").textContent = opts.subline;

    var jCard = document.getElementById("resJdrCard");
    if(jCard){
      var hasJdr = ST.includeJdr && Object.keys(ST.jdrAnswers || {}).length > 0 && window.BivecCbiV2;
      var hasSgic = Boolean(ST.sgicObj && ST.sgicObj.sgic_hash);
      var hasOrg = Boolean(ST.orgContext && (ST.orgContext.area || ST.orgContext.sede || ST.orgContext.tenure));
      if(hasJdr || hasSgic || hasOrg){
        var _e2 = window.BivecCbiV2 ? window.BivecCbiV2.esc : _escH;
        var metaBits = [];
        if(hasSgic) metaBits.push("Token anónimo SGIC (SHA-256 local): <span class=\"sgic-badge\">" + _e2(ST.sgicObj.sgic_hash) + "</span>");
        if(hasOrg){
          var oBits = [];
          if(ST.orgContext.area) oBits.push("Área: " + _e2(ST.orgContext.area));
          if(ST.orgContext.sede) oBits.push("Modalidad: " + _e2(ST.orgContext.sede));
          if(ST.orgContext.tenure) oBits.push("Antigüedad: " + _e2(ST.orgContext.tenure));
          metaBits.push(oBits.join(" · "));
        }
        document.getElementById("resSgicMeta").innerHTML = metaBits.join("<br />");
        if(hasJdr){
          var rowsH = window.BivecCbiV2.JDR_DRIVERS.map(function(d){
            var v = ST.jdrAnswers[d.id];
            var stTxt = v == null ? "Omitido" : (v <= 2 ? "Prioridad de ajuste" : (v === 3 ? "Intermedio" : "Factor protector"));
            return "<tr><td><strong>" + _e2(d.shortLabel) + "</strong></td><td>" + (v == null ? "NA" : (v + " / 5")) + "</td><td>" + stTxt + "</td></tr>";
          }).join("");
          document.getElementById("resJdrTblWrap").innerHTML = '<div class="tbl-wrap"><table><thead><tr><th>Factor causal JD-R (1 ítem)</th><th>Puntuación</th><th>Lectura operativa</th></tr></thead><tbody>' + rowsH + '</tbody></table></div>';
        } else { document.getElementById("resJdrTblWrap").innerHTML = ""; }
        jCard.style.display = "block";
      } else {
        document.getElementById("resSgicMeta").innerHTML = "";
        document.getElementById("resJdrTblWrap").innerHTML = "";
        jCard.style.display = "none";
      }
    }

    var valBox = document.getElementById("validityAlert");
    if(valBox){
      if(res.qualityFlags && res.qualityFlags.length){
        valBox.classList.add("show");
        valBox.innerHTML = '<strong>Aviso de calidad del protocolo (paradata):</strong> ' + res.qualityFlags.join(" · ") + '. Interpreta estas puntuaciones con cautela o repite la evaluación leyendo cada reactivo con pausa.';
      } else { valBox.classList.remove("show"); valBox.innerHTML = ""; }
    }

    var sCard = document.getElementById("safetyCard");
    var ahEl = document.getElementById("allHelplines");
    if(ahEl) ahEl.style.display = "none";
    if(res.alertPB75){
      sCard.style.display = "block";
      var hl = HELPLINES.find(function(x){ return x.iso === country; }) || null;
      ST.lastHelpline = hl;
      if(hl){
        document.getElementById("localHelpline").innerHTML =
          '<a class="help-pill" href="tel:'+hl.t+'">' + PHONE_SVG + ' <span>' + hl.c + ': ' + hl.n + ' · ' + hl.p + ' · Emergencias ' + hl.e + ' (' + hl.s + ')</span></a>';
      } else {
        document.getElementById("localHelpline").innerHTML =
          '<a class="help-pill" href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">' + PHONE_SVG + ' <span>Directorio internacional gratuito (Find A Helpline) · Emergencias locales 911 / 112</span></a>';
      }
      if(ahEl) ahEl.innerHTML = '<div class="tbl-wrap"><table><thead><tr><th>País</th><th>Servicio verificado</th><th>Teléfono / Emergencias</th><th>Horario y canal</th></tr></thead><tbody>'
        + HELPLINES.map(function(h){ return '<tr><td><strong>'+h.c+'</strong></td><td>'+h.n+'</td><td><a href="tel:'+h.t+'" style="font-weight:700;color:#9A3412;">'+h.p+'</a> <span style="color:#64748B;">(Urg: '+h.e+')</span></td><td>'+h.s+'</td></tr>'; }).join("")
        + '</tbody></table></div>';
    } else {
      sCard.style.display = "none";
      document.getElementById("localHelpline").innerHTML = "";
      if(ahEl) ahEl.innerHTML = "";
      ST.lastHelpline = null;
    }
  }

  window.restartTest = function(skipConfirm){
    if(!skipConfirm && (Object.keys(ST.answers || {}).length > 0 || ST.lastRes)){
      if(!window.confirm("¿Reiniciar la evaluación CBI-19 y borrar las respuestas actuales en pantalla?")) return;
    }
    setProg(0);
    clearCbiProgress();
    try { sessionStorage.removeItem(K_CBI_LAST_REP); } catch(_){}
    ST.answers = {}; ST.para = {}; ST.jdrAnswers = {}; ST.sgicObj = null; ST.edu = ""; ST.orgContext = null; ST.lastRes = null;
    ["sgicMes","sgicDia","sgicMadre","sgicHerm","sgicCiudad","inpOrgArea","selOrgSede","selOrgTenure","selWave","inpAge","selSex","selSector","inpPartCode"].forEach(function(id){
      var el = document.getElementById(id); if(el) el.value = "";
    });
    ["chkConsent","chkNormConsent","chkHfConsent"].forEach(function(id){ var el = document.getElementById(id); if(el) el.checked = false; });
    document.querySelectorAll(".edu-btn").forEach(function(b){ b.classList.remove("active"); });
    var sp = document.getElementById("sgicPreviewHash"); if(sp) sp.textContent = "Sin generar";
    var ex = document.getElementById("expStatus"); if(ex) ex.textContent = "";
    var ah = document.getElementById("allHelplines"); if(ah){ ah.style.display = "none"; ah.innerHTML = ""; }
    var jc = document.getElementById("resJdrCard"); if(jc) jc.style.display = "none";
    showScreen("scrIntro");
    syncSavedHint();
  };

  var _cdn = {};
  function loadCdn(u){
    if(_cdn[u]) return _cdn[u];
    _cdn[u] = new Promise(function(res,rej){
      var settled = false;
      var s = document.createElement("script");
      var timer = setTimeout(function(){
        if(settled) return;
        settled = true;
        try { s.remove(); } catch(_){}
        delete _cdn[u];
        rej(new Error("Tiempo de espera agotado al cargar recurso (15 s)."));
      }, 15000);
      var _sri = {"https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js":"sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz","https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js":"sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3","https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js":"sha384-voAWf+DQNBx+Eya8tGEw2DHSo8aPM0bTyJhi+ZbLLfV6HzrvPV/UqIvc3+ULj7bS","https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js":"sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG","https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js":"sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y","https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js":"sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"};
      s.src = u; if (_sri[u]) { s.integrity = _sri[u]; s.crossOrigin = "anonymous"; } s.async = true;
      s.onload = function(){ if(settled) return; settled = true; clearTimeout(timer); res(); };
      s.onerror = function(err){ if(settled) return; settled = true; clearTimeout(timer); try { s.remove(); } catch(_){} delete _cdn[u]; rej(err || new Error("No se pudo cargar " + u)); };
      document.head.appendChild(s);
    });
    return _cdn[u];
  }
  function pdfSafe(s){
    return String(s || "").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/±/g, "+/-").replace(/\u2014/g, "-").replace(/\u2013/g, "-").replace(/\u2192/g, "->").replace(/\u00b7/g, "|");
  }
  function safeExcelCell(v){
    if(typeof v !== "string") return v;
    return /^[=+\-@\t\r]/.test(v) ? ("'" + v) : v;
  }

  window.downloadCbiPdf = async function(){
    if(!ST.lastRes) return;
    var st = document.getElementById("expStatus");
    st.textContent = "Generando informe PDF A4...";
    try {
      if(typeof window.jspdf === "undefined") await loadCdn("https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js");
      var doc = new window.jspdf.jsPDF({orientation:"p", unit:"mm", format:"a4"});
      var center = (document.getElementById("repCenter").value || "").trim() || "BIVEC Open Lab";
      var evalr = (document.getElementById("repEval").value || "").trim() || "Evaluación anónima (0 PII)";
      var r = ST.lastRes;
      doc.setFillColor(20, 43, 71); doc.rect(0, 0, 210, 4, "F");
      doc.setFillColor(15, 118, 110); doc.rect(0, 4, 210, 1.2, "F");
      var logoUrl = "";
      try {
        var rd = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}");
        if(rd && rd.plan === "pro") logoUrl = rd.logo || localStorage.getItem("bivec:report_logo_dataurl") || "";
      } catch(e){}
      var headX = 18;
      if(logoUrl && /^data:image\/(png|jpeg|jpg);base64,/i.test(logoUrl)){
        try { doc.addImage(logoUrl, /jpeg|jpg/i.test(logoUrl) ? "JPEG" : "PNG", 18, 12, 24, 13, undefined, "FAST"); headX = 46; } catch(e){}
      }
      doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.setTextColor(15, 118, 110);
      doc.text(pdfSafe(center.toUpperCase() + "  |  INFORME PSICOMÉTRICO CBI-19"), headX, 17);
      doc.setFontSize(15.5); doc.setTextColor(20, 43, 71);
      doc.text("Informe de Desgaste Ocupacional (Burnout CBI-19)", headX, 24.5);
      doc.setFont("helvetica","normal"); doc.setFontSize(8.6); doc.setTextColor(71, 85, 105);
      var regLabelPdf = (window.BivecCbiV2 && window.BivecCbiV2.REGISTERS[ST.register]) ? window.BivecCbiV2.REGISTERS[ST.register].label : "Tú (Molinero Ruiz, 2013)";
      var metaPdf = "Referencia: " + evalr + "  |  Fecha: " + new Date().toLocaleDateString("es-ES") + "  |  Registro: " + regLabelPdf + "  |  BIVEC-MT-04 v2.0";
      if(ST.sgicObj && ST.sgicObj.sgic_hash) metaPdf += "  |  SGIC: " + ST.sgicObj.sgic_hash;
      if(ST.orgContext && (ST.orgContext.area || ST.orgContext.sede || ST.orgContext.tenure)){
        var oc = [];
        if(ST.orgContext.area) oc.push("Área: " + ST.orgContext.area);
        if(ST.orgContext.sede) oc.push("Modalidad: " + ST.orgContext.sede);
        if(ST.orgContext.tenure) oc.push("Antigüedad: " + ST.orgContext.tenure);
        metaPdf += "  |  " + oc.join(" | ");
      }
      var metaLines = doc.splitTextToSize(pdfSafe(metaPdf), 174);
      doc.text(metaLines, 18, 31.5);
      var ruleY = 31.5 + metaLines.length * 4.1 + 1.5;
      doc.setLineWidth(0.5); doc.setDrawColor(20, 43, 71); doc.line(18, ruleY, 192, ruleY);

      var y = ruleY + 6.5;
      if(r.qualityFlags && r.qualityFlags.length){
        var qLines = doc.splitTextToSize(pdfSafe("AVISO DE CALIDAD DEL PROTOCOLO: " + r.qualityFlags.join(" | ") + ". Interpretar con cautela o reaplicar con pausa."), 166);
        var qH = qLines.length * 4.4 + 6;
        doc.setFillColor(248,249,250); doc.setDrawColor(17,24,39);
        doc.rect(18, y-3.5, 174, qH, "F");
        doc.setLineWidth(1.2); doc.line(18, y-3.5, 18, y-3.5+qH);
        doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.setTextColor(17,24,39);
        doc.text(qLines, 22, y+1.5);
        y += qH + 4;
      }

      doc.setFont("helvetica","bold"); doc.setFontSize(10); doc.setTextColor(17,24,39);
      doc.text("1. Puntuaciones por subescala independiente (escala 0 a 100 | sin suma global)", 18, y);
      y += 5.5;
      doc.setDrawColor(17,24,39); doc.setLineWidth(0.6); doc.line(18, y, 192, y);
      y += 5;
      var colX = [19, 88, 111, 134], colW = [66, 21, 21, 57];
      var tbl = [
        ["Subescala", "Válidos", "Media", "Nivel (Borritz / Creedy)"],
        ["PB - Desgaste Personal", r.PB.answered + " / 6", fmt1(r.PB.score), pdfSafe(r.PB.band.lbl)],
        ["WB - Desgaste Laboral (wb7 inv.)", r.WB.answered + " / 7", fmt1(r.WB.score), pdfSafe(r.WB.band.lbl)],
        ["CB - Clientes (" + ST.targetNoun + ")", r.CB.omitted ? "Omitida" : (r.CB.answered + " / 6"), r.CB.omitted ? "N/A" : fmt1(r.CB.score), pdfSafe(r.CB.band.lbl)]
      ];
      tbl.forEach(function(row, ri){
        doc.setFont("helvetica", ri===0 ? "bold" : "normal");
        doc.setFontSize(8.6); doc.setTextColor(17,24,39);
        var wrapped = row.map(function(cell, ci){ return doc.splitTextToSize(pdfSafe(cell), colW[ci]); });
        var maxLines = Math.max.apply(null, wrapped.map(function(w){ return w.length; }));
        var rowH = maxLines * 4.2 + 3.2;
        if(ri===0){ doc.setFillColor(248,249,250); doc.rect(18, y-4.2, 174, rowH, "F"); }
        wrapped.forEach(function(lines, ci){ doc.text(lines, colX[ci], y); });
        y += rowH;
        doc.setDrawColor(ri===0 ? 17 : 209, ri===0 ? 24 : 213, ri===0 ? 39 : 219);
        doc.setLineWidth(ri===0 ? 0.45 : 0.25);
        doc.line(18, y-3.6, 192, y-3.6);
      });
      doc.setDrawColor(17,24,39); doc.setLineWidth(0.6); doc.line(18, y-3.6, 192, y-3.6);

      y += 4;
      doc.setFont("helvetica","bold"); doc.setFontSize(10); doc.setTextColor(17,24,39);
      doc.text("2. Perfil gráfico (umbrales: riesgo >= 50 y prioridad >= 75)", 18, y);
      var imgData = document.getElementById("cbiChart").toDataURL("image/png");
      doc.addImage(imgData, "PNG", 18, y + 3, 174, 53);
      y += 61;

      if(r.alertPB75){
        var hl = ST.lastHelpline;
        var hlTxt = hl
          ? ("Línea gratuita en " + hl.c + ": " + hl.n + " - Tel. " + hl.p + " | Emergencias: " + hl.e + " (" + hl.s + ").")
          : "Directorio gratuito internacional: https://findahelpline.com/ | Emergencias locales: 911 / 112.";
        var sLines1 = doc.splitTextToSize(pdfSafe("AVISO PREVENTIVO DE CUIDADO EMOCIONAL (PB >= 75): El desgaste personal elevado converge con síntomas depresivos/ansiosos. Se recomienda valoración profesional voluntaria y tamizaje PHQ-9/GAD-7 (somosbivec.com/test-phq-gad-es/)."), 166);
        var sLines2 = doc.splitTextToSize(pdfSafe(hlTxt), 166);
        var boxH = (sLines1.length + sLines2.length) * 4.3 + 8;
        doc.setFillColor(248,249,250); doc.setDrawColor(17,24,39);
        doc.rect(18, y, 174, boxH, "F");
        doc.setLineWidth(1.4); doc.line(18, y, 18, y + boxH);
        doc.setFont("helvetica","bold"); doc.setFontSize(8.6); doc.setTextColor(17,24,39);
        doc.text(sLines1, 22, y + 5);
        doc.setFont("helvetica","normal"); doc.setFontSize(8.4); doc.setTextColor(55,65,81);
        doc.text(sLines2, 22, y + 5 + sLines1.length * 4.3 + 1.5);
        y += boxH + 5;
      }

      var secPdf = 3;
      if(ST.includeJdr && Object.keys(ST.jdrAnswers || {}).length && window.BivecCbiV2){
        if(y > 225){ doc.addPage(); y = 22; }
        doc.setTextColor(17,24,39); doc.setFont("helvetica","bold"); doc.setFontSize(10);
        doc.text(pdfSafe((secPdf++) + ". Drivers causales JD-R (indicadores operativos de 1 ítem | escala 1 a 5)"), 18, y);
        y += 5;
        doc.setFont("helvetica","normal"); doc.setFontSize(8.3); doc.setTextColor(55,65,81);
        window.BivecCbiV2.JDR_DRIVERS.forEach(function(d){
          var v = ST.jdrAnswers[d.id];
          var lbl = v == null ? "Omitido" : (v + "/5 (" + (v <= 2 ? "Prioridad de ajuste" : (v === 3 ? "Intermedio" : "Factor protector")) + ")");
          doc.text(pdfSafe("- " + d.shortLabel + ": " + lbl), 20, y);
          y += 4.3;
        });
        y += 3;
      }

      if(y > 245){ doc.addPage(); y = 22; }
      doc.setTextColor(17,24,39); doc.setFont("helvetica","bold"); doc.setFontSize(10);
      doc.text((secPdf++) + ". Reglas interpretativas y referencias primarias", 18, y);
      y += 5.5;
      doc.setFont("helvetica","normal"); doc.setFontSize(8.5); doc.setTextColor(55,65,81);
      [
        "- Umbrales: 0-49,9 Bajo | 50,0-74,9 Moderado (riesgo predictivo Borritz et al., 2006b) | 75,0-99,9 Alto | 100,0 Severo (Creedy et al., 2017).",
        "- Seguimiento: >= 5,0 pts indican cambio relevante en equipos (MID); a nivel individual se requieren +/-16,3 pts (PB) o +/-19,5 pts (WB) (RCI 95 %).",
        "- Alcance: El burnout es un fenómeno ocupacional (CIE-11 QD85), no un diagnóstico psiquiátrico ni sustituye normativa estatal obligatoria.",
        "- Referencias: Kristensen et al. (2005, Work & Stress); Molinero Ruiz et al. (2013, Rev. Esp. Salud Pública); Manual BIVEC-MT-04 v2.0 (somosbivec.com/burnout-laboral/)."
      ].forEach(function(ln){
        var split = doc.splitTextToSize(pdfSafe(ln), 174);
        doc.text(split, 18, y);
        y += split.length * 4.4 + 1.2;
      });
      var pdfFname = "Informe_Burnout_CBI19_BIVEC.pdf";
      if(window.BivecDownload && typeof window.BivecDownload.smartDownload === "function"){
        var dlOk = await window.BivecDownload.smartDownload(doc.output("blob"), pdfFname);
        st.textContent = dlOk ? "Informe PDF A4 descargado correctamente." : "Si tu navegador interno bloqueó la descarga, toca «Abrir en Chrome» arriba.";
      } else {
        doc.save(pdfFname);
        st.textContent = "Informe PDF A4 descargado correctamente.";
      }
    } catch(e){ st.textContent = "No se pudo generar el PDF (verifica tu conexión)."; }
  };

  window.downloadCbiExcel = async function(){
    if(!ST.lastRes) return;
    var st = document.getElementById("expStatus");
    st.textContent = "Generando libro Excel (.xlsx) con diseño editorial BIVEC...";
    try {
      if(typeof window.ExcelJS === "undefined") await loadCdn("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js");
      var r = ST.lastRes;
      var wb = new window.ExcelJS.Workbook();
      wb.creator = "BIVEC Open Lab (somosbivec.com)";
      wb.created = new Date();
      var styleSheet = function(ws, titleTxt, headers, rows, colWidths){
        ws.views = [{ state: "frozen", ySplit: 2 }];
        var tRow = ws.addRow([titleTxt]);
        ws.mergeCells(1, 1, 1, headers.length);
        tRow.height = 26;
        tRow.getCell(1).font = { name: "Calibri", size: 12, bold: true, color: { argb: "FFFFFFFF" } };
        tRow.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF142B47" } };
        tRow.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
        var hRow = ws.addRow(headers);
        hRow.height = 22;
        hRow.eachCell(function(c){
          c.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
          c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
          c.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
        });
        rows.forEach(function(arr, ri){
          var dr = ws.addRow(arr.map(safeExcelCell));
          dr.eachCell(function(c){
            c.font = { name: "Calibri", size: 10, color: { argb: "FF0F172A" } };
            if(ri % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F7FA" } };
            c.border = { bottom: { style: "thin", color: { argb: "FFE2E8F0" } } };
          });
        });
        var fRow = ws.addRow(["Generado con BIVEC Open Lab · somosbivec.com/test-burnout-cbi/ · Arquitectura 0 PII · Manual BIVEC-MT-04 v2.0"]);
        ws.mergeCells(fRow.number, 1, fRow.number, headers.length);
        fRow.getCell(1).font = { name: "Calibri", size: 8.5, italic: true, color: { argb: "FF64748B" } };
        colWidths.forEach(function(w, i){ ws.getColumn(i + 1).width = w; });
      };
      var qFlagTxt = (r.qualityFlags && r.qualityFlags.length) ? r.qualityFlags.join(" | ") : "OK";
      styleSheet(wb.addWorksheet("Resumen_CBI19"),
        "BIVEC Open Lab · Resultados Burnout Laboral CBI-19 (BIVEC-MT-04 v2.0)",
        ["Subescala","Respondidos","Media_0_100","Nivel","Alerta_PB75","Calidad_Paradata"],
        [
          ["PB · Desgaste Personal", r.PB.answered+"/6", r.PB.score===null?"NA":r.PB.score, r.PB.band.lbl, r.alertPB75?1:0, qFlagTxt],
          ["WB · Desgaste Laboral", r.WB.answered+"/7", r.WB.score===null?"NA":r.WB.score, r.WB.band.lbl, "", qFlagTxt],
          ["CB · Desgaste Clientes", r.CB.omitted?"Omitida":(r.CB.answered+"/6"), r.CB.score===null?"NA":r.CB.score, r.CB.band.lbl, "", qFlagTxt]
        ], [28, 14, 14, 28, 13, 34]
      );
      var s2Rows = ITEMS_BASE.map(function(it, idx){
        var raw = ST.answers[it.id];
        var sc = (raw===undefined||raw===null) ? "" : (it.rev ? (4-raw)*25 : raw*25);
        return [idx+1, it.id, it.sub, it.anc==="int"?"Intensidad":"Frecuencia", it.rev?"SI (INV)":"NO", raw===undefined?"":raw, sc, it.t.replace("{N}", ST.targetNoun)];
      });
      styleSheet(wb.addWorksheet("Respuestas_19_Items"),
        "Respuestas ítem por ítem (CBI-19 · escala 0-4 a 0-100 · wb7 invertido)",
        ["N","ID","Subescala","Anclaje","Invertido","Respuesta_0_4","Puntaje_0_100","Reactivo"],
        s2Rows, [6, 8, 11, 13, 11, 14, 14, 54]
      );
      styleSheet(wb.addWorksheet("Referencia_Cohortes"),
        "Cohortes ocupacionales publicadas (referencia comparativa · no baremo nacional)",
        ["Cohorte publicada","N","PB_M","PB_DE","WB_M","WB_DE","CB_M","Fuente"],
        [
          ["Dinamarca PUMA",1914,35.9,16.5,33.0,17.7,30.9,"Kristensen et al. (2005)"],
          ["España Multisector (377 de 479)",377,32.2,18.6,29.4,17.1,34.5,"Molinero Ruiz et al. (2013)"],
          ["Perú PUCP",160,29.7,14.8,27.8,16.1,16.1,"Hernández Breña et al. (2022)"]
        ], [32, 8, 9, 9, 9, 9, 9, 28]
      );
      var s4Rows = [
        ["Registro_Linguistico", ST.register || "tu"],
        ["SGIC_Hash_0PII", (ST.sgicObj && ST.sgicObj.sgic_hash) ? ST.sgicObj.sgic_hash : "NA"],
        ["SGIC_LOO_Hashes", (ST.sgicObj && ST.sgicObj.sgic_loo) ? ST.sgicObj.sgic_loo.join("|") : "NA"],
        ["Area_Organizacional", (ST.orgContext && ST.orgContext.area) || ""],
        ["Modalidad_Sede", (ST.orgContext && ST.orgContext.sede) || ""],
        ["Antiguedad", (ST.orgContext && ST.orgContext.tenure) || ""]
      ];
      if(ST.includeJdr && window.BivecCbiV2){
        window.BivecCbiV2.JDR_DRIVERS.forEach(function(d){
          var v = ST.jdrAnswers[d.id];
          s4Rows.push([d.id + " (" + d.shortLabel + ")", v == null ? "NA" : v]);
        });
      }
      styleSheet(wb.addWorksheet("Contexto_SGIC_JDR"),
        "Contexto laboral, código anónimo SGIC (0 PII) y Drivers JD-R",
        ["Campo","Valor"], s4Rows, [34, 42]
      );
      var buf = await wb.xlsx.writeBuffer();
      var blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      if(window.BivecDownload && window.BivecDownload.smartDownload) await window.BivecDownload.smartDownload(blob, "Resultados_Burnout_CBI19_BIVEC.xlsx");
      else {
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "Resultados_Burnout_CBI19_BIVEC.xlsx";
        document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }
      st.textContent = "✓ Libro Excel profesional de 4 hojas descargado.";
    } catch(e){ st.textContent = "No se pudo generar el Excel (verifica tu conexión)."; }
  };

  window.switchCbiAppTab = function(tab, skipUrlSync){
    var isB2B = tab === "b2b";
    setProg(0);
    showScreen(isB2B ? "scrTeamB2B" : (ST.panelCode ? "scrPanel" : "scrIntro"));
    if(!skipUrlSync && !ST.studyCode && !ST.panelCode){
      try {
        var u = new URL(location.href);
        if(isB2B) u.searchParams.set("vista", "equipo");
        else { u.searchParams.delete("vista"); u.searchParams.delete("tab"); }
        history.replaceState(null, "", u.pathname + u.search);
      } catch(e){}
    }
    if(isB2B && !ST.b2bAnalysis){
      if(window.BivecCbiV2) loadB2bDemo();
      else { var sm = document.getElementById("b2bStatusMsg"); if(sm) sm.textContent = "El módulo B2B no cargó; recarga la página."; }
    }
  };

  window.pickJdr = function(id, v){
    ST.jdrAnswers[id] = v;
    saveCbiProgress();
    document.querySelectorAll('.jdr-opt[data-jdr="'+id+'"]').forEach(function(b){ b.classList.toggle("active", Number(b.dataset.v) === v); });
  };

  window.refreshSgicPreview = async function(){
    if(!window.BivecCbiV2) return;
    var m = ((document.getElementById("sgicMes")||{}).value || "").trim();
    var d = ((document.getElementById("sgicDia")||{}).value || "").trim();
    var ma = ((document.getElementById("sgicMadre")||{}).value || "").trim();
    var h = ((document.getElementById("sgicHerm")||{}).value || "").trim();
    var ci = ((document.getElementById("sgicCiudad")||{}).value || "").trim();
    var out = document.getElementById("sgicPreviewHash");
    var filled = [m, d, ma, h, ci].filter(Boolean).length;
    if(filled === 0){ ST.sgicObj = null; if(out) out.textContent = "Sin generar"; return; }
    if(filled < 3){ ST.sgicObj = null; if(out) out.textContent = "Completa ≥ 3 de 5 campos"; return; }
    ST.sgicObj = await window.BivecCbiV2.buildSgicHashes({birthMonth:m, birthDay:d, mother2:ma, olderSibs:h, city2:ci}, ST.studyCode || "BIVEC2026");
    if(out) out.textContent = ST.sgicObj.sgic_hash;
  };

  window.downloadCbiDocx = function(){
    var st = document.getElementById("expStatus");
    if(!ST.lastRes) return;
    if(!window.BivecCbiV2){ if(st) st.textContent = "No se pudo cargar el generador Word (.docx); recarga la página."; return; }
    var regMeta = window.BivecCbiV2.REGISTERS[ST.register];
    window.BivecCbiV2.downloadIndividualCbiDocx({
      res: ST.lastRes,
      center: (document.getElementById("repCenter")||{}).value || "BIVEC Open Lab",
      evaluator: (document.getElementById("repEval")||{}).value || "Evaluación anónima (0 PII)",
      targetNoun: ST.targetNoun,
      registerLabel: regMeta ? regMeta.label : "Tú (Molinero Ruiz, 2013)",
      sgicHash: (ST.sgicObj && ST.sgicObj.sgic_hash) ? ST.sgicObj.sgic_hash : null,
      orgContext: ST.orgContext || null,
      chartCanvas: document.getElementById("cbiChart"),
      jdrAnswers: ST.includeJdr ? ST.jdrAnswers : null,
      helpline: ST.lastHelpline
    });
    if(st) st.textContent = "Informe editable Word (.docx) descargado correctamente.";
  };

  // B2B Executive Team Dashboard Rendering
  window.renderB2bRegulatoryNote = function(){
    if(!window.BivecCbiV2) return;
    var sel = document.getElementById("b2bRegCountry");
    var code = sel ? sel.value : "INT";
    var reg = window.BivecCbiV2.REGULATORY_BRIDGES[code] || window.BivecCbiV2.REGULATORY_BRIDGES.INT;
    var el = document.getElementById("b2bRegNoteTxt");
    if(el) el.innerHTML = "<strong>" + window.BivecCbiV2.esc(reg.country) + " (" + window.BivecCbiV2.esc(reg.law) + "):</strong> " + window.BivecCbiV2.esc(reg.clause);
  };

  function renderB2bDashboard(analysis){
    ST.b2bAnalysis = analysis;
    var V2 = window.BivecCbiV2;
    document.getElementById("b2bDashboardHost").style.display = "block";
    renderB2bRegulatoryNote();

    var ov = analysis.overall;
    var lockEl = document.getElementById("b2bPrivacyLock");
    var duty = document.getElementById("b2bDutyBanner");
    var hmCard = document.getElementById("b2bHeatmapCard");
    var parCard = document.getElementById("b2bParetoCard");
    var lCard = document.getElementById("b2bLongitCard");
    var actCard = document.getElementById("b2bActionCard");

    if(ov.suppressed){
      document.getElementById("btnB2bDocx").disabled = true;
      duty.classList.remove("show");
      lockEl.classList.add("show");
      lockEl.innerHTML = "<strong>Protección estricta de privacidad k ≥ " + analysis.kThreshold + " activa:</strong> la oleada " + V2.esc(ov.waveLabel) + " tiene menos de " + analysis.kThreshold + " protocolos válidos. Todas las medias, porcentajes por área, drivers JD-R y comparativas longitudinales se suprimen para impedir cualquier reidentificación individual.";
      document.getElementById("b2bKpiBar").innerHTML =
        '<div class="b2b-kpi-cell"><div class="bk-lbl">PB · Personal</div><div class="bk-val" style="font-size:1rem;">Protegido (&lt; 10)</div><div class="bk-sub">Privacidad 0 PII</div></div>'
        + '<div class="b2b-kpi-cell"><div class="bk-lbl">WB · Laboral</div><div class="bk-val" style="font-size:1rem;">Protegido (&lt; 10)</div><div class="bk-sub">Privacidad 0 PII</div></div>'
        + '<div class="b2b-kpi-cell"><div class="bk-lbl">CB · Clientes</div><div class="bk-val" style="font-size:1rem;">Protegido (&lt; 10)</div><div class="bk-sub">Privacidad 0 PII</div></div>'
        + '<div class="b2b-kpi-cell"><div class="bk-lbl">Cobertura</div><div class="bk-val">&lt; ' + analysis.kThreshold + '</div><div class="bk-sub">Se requieren ≥ ' + analysis.kThreshold + ' válidos</div></div>';
      hmCard.style.display = "none"; parCard.style.display = "none"; lCard.style.display = "none"; actCard.style.display = "none";
      return;
    }

    lockEl.classList.remove("show");
    document.getElementById("btnB2bDocx").disabled = false;
    hmCard.style.display = "block"; actCard.style.display = "block";

    if(ov.dutyOfCareTrigger){
      duty.classList.add("show");
      duty.innerHTML = "<strong>Protocolo Duty-of-Care activado (PB ≥ 75 supera el 15 %):</strong> " + V2.fmtPct(ov.pbGe75) + " de la plantilla válida se ubica en desgaste personal alto. Difundir canales gratuitos confidenciales a toda la organización (0 PII).";
    } else { duty.classList.remove("show"); }

    var gapTxt = ov.attributionGap !== null ? ((ov.attributionGap > 0 ? "+" : "") + V2.fmt1(ov.attributionGap) + " pts") : "NA";
    var pbValHtml = ov.pbSuppressed ? '<span style="font-size:1rem;">Protegido (&lt; 10)</span>' : V2.fmt1(ov.pbMean);
    var wbValHtml = ov.wbSuppressed ? '<span style="font-size:1rem;">Protegido (&lt; 10)</span>' : V2.fmt1(ov.wbMean);
    var cbValHtml = ov.cbSuppressed ? '<span style="font-size:1rem;">Protegido (&lt; 10)</span>' : (ov.cbMean !== null ? V2.fmt1(ov.cbMean) : "N/A");
    var cbSubHtml = ov.cbSuppressed ? "Privacidad 0 PII activa" : (ov.cbN >= analysis.kThreshold ? ("n = " + ov.cbN + " · ≥ 50: " + V2.fmtPct(ov.cbGe50)) : "Sin puestos con atención directa");

    document.getElementById("b2bKpiBar").innerHTML =
      '<div class="b2b-kpi-cell"><div class="bk-lbl">PB · Desgaste Personal</div><div class="bk-val">' + pbValHtml + '</div><div class="bk-sub">' + (ov.pbSuppressed ? 'Privacidad 0 PII' : ('≥ 50: ' + V2.fmtPct(ov.pbGe50) + ' · ≥ 75: ' + V2.fmtPct(ov.pbGe75))) + '</div></div>'
      + '<div class="b2b-kpi-cell"><div class="bk-lbl">WB · Desgaste Laboral</div><div class="bk-val">' + wbValHtml + '</div><div class="bk-sub">' + (ov.wbSuppressed ? 'Privacidad 0 PII' : ('≥ 50: ' + V2.fmtPct(ov.wbGe50) + ' · WB−PB: ' + gapTxt + ' (' + V2.attributionLabel(ov.attributionGap) + ')')) + '</div></div>'
      + '<div class="b2b-kpi-cell"><div class="bk-lbl">CB · Clientes / Usuarios</div><div class="bk-val">' + cbValHtml + '</div><div class="bk-sub">' + cbSubHtml + '</div></div>'
      + '<div class="b2b-kpi-cell"><div class="bk-lbl">Cobertura y Validez</div><div class="bk-val">' + ov.n + ' / ' + ov.totalReceived + '</div><div class="bk-sub">' + ov.excludedQuality + ' excluidos por paradata · Oleada ' + V2.esc(ov.waveLabel) + '</div></div>';

    var secIdx = 1;
    document.getElementById("b2bHdrHeatmap").textContent = (secIdx++) + ". Mapa de Calor por Área (Supresión Primaria y Secundaria k ≥ " + analysis.kThreshold + ")";
    function tile(v, sup){
      if(sup) return '<span class="hm-sup-pill">Protegido (&lt; ' + analysis.kThreshold + ')</span>';
      if(v === null || v === undefined) return '<span style="color:#64748B;">N/A</span>';
      var cls = v >= 75 ? "hm-high" : (v >= 50 ? "hm-mod" : "hm-low");
      var mk = v >= 75 ? "● " : (v >= 50 ? "◐ " : "○ ");
      return '<span class="hm-tile ' + cls + '">' + mk + V2.fmt1(v) + '</span>';
    }
    var hmRowsHtml = analysis.areas.map(function(a){
      if(a.suppressed){
        var isSec = a.suppressionReason === "secondary";
        var why = isSec ? "Supresión secundaria anti-resta · 0 PII" : ("Protegido · n &lt; " + analysis.kThreshold + " · 0 PII");
        return '<tr><td><strong>' + V2.esc(a.name) + '</strong></td><td>' + (isSec ? "Proteg." : ("&lt; " + analysis.kThreshold)) + '</td><td colspan="5" class="hm-sup-cell"><span class="hm-sup-pill">' + why + '</span></td></tr>';
      }
      var pr = V2.priorityTier(a);
      var lpBadge = a.lowPrecision ? ' <span style="font-size:0.7rem;color:#64748B;">(n&lt;25)</span>' : '';
      return '<tr><td><strong>' + V2.esc(a.name) + '</strong>' + lpBadge + '</td><td>' + a.n + '</td><td>' + tile(a.pbMean, a.pbSuppressed) + '</td><td>' + tile(a.wbMean, a.wbSuppressed) + '</td><td>' + tile(a.cbMean, a.cbSuppressed) + '</td><td>' + (a.wbSuppressed ? '<span class="hm-sup-pill">Proteg.</span>' : V2.fmtPct(a.wbGe50)) + '</td><td><strong>' + pr.label + '</strong></td></tr>';
    }).join("");
    if(analysis.suppressedRollup){
      var sr = analysis.suppressedRollup;
      hmRowsHtml += '<tr style="background:#F8FAFC;"><td><em>' + V2.esc(sr.name) + '</em></td><td>' + sr.n + '</td><td>' + tile(sr.pbMean, sr.pbSuppressed) + '</td><td>' + tile(sr.wbMean, sr.wbSuppressed) + '</td><td>' + tile(sr.cbMean, sr.cbSuppressed) + '</td><td>' + (sr.wbSuppressed ? '<span class="hm-sup-pill">Proteg.</span>' : V2.fmtPct(sr.wbGe50)) + '</td><td>Agregado seguro</td></tr>';
    }
    document.getElementById("b2bHeatmapHost").innerHTML = '<table><thead><tr><th>Área / Unidad</th><th>n</th><th>PB</th><th>WB</th><th>CB</th><th>% WB ≥ 50</th><th>Prioridad</th></tr></thead><tbody>' + hmRowsHtml + '</tbody></table>';

    var hasJdrStats = Boolean(analysis.jdrStats && analysis.jdrStats.length);
    if(hasJdrStats){
      parCard.style.display = "block";
      document.getElementById("b2bHdrPareto").textContent = (secIdx++) + ". Diagnóstico Causal: Pareto de 6 Factores JD-R";
      document.getElementById("b2bParetoHost").innerHTML = V2.renderParetoSvg(analysis.jdrStats);
    } else { parCard.style.display = "none"; }

    if(analysis.longitudinal && !analysis.longitudinal.suppressed){
      var lg = analysis.longitudinal;
      var w1 = lg.baseWaveLabel || "T1", w2 = lg.primaryWaveLabel || "T2";
      lCard.style.display = "block";
      document.getElementById("b2bHdrLongit").textContent = (secIdx++) + ". Seguimiento Longitudinal " + w1 + " → " + w2 + " (SGIC 0-PII · MID y RCI 95 %)";
      document.getElementById("b2bLongitMeta").innerHTML = "Comparativa grupal " + V2.esc(w1) + " (<em>n</em> = " + lg.t1.n + ") frente a " + V2.esc(w2) + " (<em>n</em> = " + lg.t2.n + ") · <strong>" + lg.pairedCount + " pares anónimos SGIC</strong> · MID grupal ≥ 5,0 pts.";
      document.getElementById("b2bDumbbellHost").innerHTML = V2.renderDumbbellSvg(lg);
      function midTxt(d){ return d===null?("N/A o &lt; " + analysis.kThreshold):(d<=-5?"Mejoría relevante (MID ≤ −5,0)":(d>=5?"Deterioro relevante (MID ≥ +5,0)":"Sin cambio relevante (|Δ| < 5,0)")); }
      function mSdHtml(m, sd, sup){ return sup ? ('<span class="hm-sup-pill">Protegido (&lt; ' + analysis.kThreshold + ')</span>') : (m !== null ? (V2.fmt1(m) + ' ± ' + V2.fmt1(sd)) : 'N/A'); }
      document.getElementById("b2bLongitTblHost").innerHTML = '<table><thead><tr><th>Subescala</th><th>' + V2.esc(w1) + ' (M ± DE)</th><th>' + V2.esc(w2) + ' (M ± DE)</th><th>Δ (' + V2.esc(w2) + ' − ' + V2.esc(w1) + ')</th><th>Lectura MID (≥ 5,0 pts)</th></tr></thead><tbody>'
        + '<tr><td><strong>PB · Personal</strong></td><td>' + mSdHtml(lg.t1.pbMean, lg.t1.pbSd, lg.t1.pbSuppressed) + '</td><td>' + mSdHtml(lg.t2.pbMean, lg.t2.pbSd, lg.t2.pbSuppressed) + '</td><td><strong>' + (lg.deltaPB!==null?((lg.deltaPB>0?"+":"") + V2.fmt1(lg.deltaPB)):"N/A") + '</strong></td><td>' + midTxt(lg.deltaPB) + '</td></tr>'
        + '<tr><td><strong>WB · Laboral</strong></td><td>' + mSdHtml(lg.t1.wbMean, lg.t1.wbSd, lg.t1.wbSuppressed) + '</td><td>' + mSdHtml(lg.t2.wbMean, lg.t2.wbSd, lg.t2.wbSuppressed) + '</td><td><strong>' + (lg.deltaWB!==null?((lg.deltaWB>0?"+":"") + V2.fmt1(lg.deltaWB)):"N/A") + '</strong></td><td>' + midTxt(lg.deltaWB) + '</td></tr>'
        + '<tr><td><strong>CB · Clientes</strong></td><td>' + mSdHtml(lg.t1.cbMean, lg.t1.cbSd, lg.t1.cbSuppressed) + '</td><td>' + mSdHtml(lg.t2.cbMean, lg.t2.cbSd, lg.t2.cbSuppressed) + '</td><td><strong>' + (lg.deltaCB!==null?((lg.deltaCB>0?"+":"") + V2.fmt1(lg.deltaCB)):"N/A") + '</strong></td><td>' + midTxt(lg.deltaCB) + '</td></tr>'
        + '</tbody></table>';
      var rciBox = document.getElementById("b2bRciBox");
      var rciLines = [];
      if(lg.rciPB && !lg.rciPB.suppressed && lg.rciPB.nPairs >= analysis.kThreshold){
        rciLines.push("<strong>PB (RCI ±16,3 pts · n = " + lg.rciPB.nPairs + "):</strong> " + lg.rciPB.improved + " mejoría fiable · " + lg.rciPB.unchanged + " estables · " + lg.rciPB.worsened + " deterioro fiable (d<sub>z</sub> = " + (lg.rciPB.dz != null ? String(lg.rciPB.dz).replace(".", ",") : "NA") + ")");
      }
      if(lg.rciWB && !lg.rciWB.suppressed && lg.rciWB.nPairs >= analysis.kThreshold){
        rciLines.push("<strong>WB (RCI ±19,5 pts · n = " + lg.rciWB.nPairs + "):</strong> " + lg.rciWB.improved + " mejoría fiable · " + lg.rciWB.unchanged + " estables · " + lg.rciWB.worsened + " deterioro fiable (d<sub>z</sub> = " + (lg.rciWB.dz != null ? String(lg.rciWB.dz).replace(".", ",") : "NA") + ")");
      }
      if(rciLines.length){ rciBox.innerHTML = "<strong>Cambio individual fiable pareado (Jacobson &amp; Truax, 1991 · 0 PII):</strong><br />" + rciLines.join("<br />"); rciBox.style.display = "block"; }
      else { rciBox.style.display = "none"; }
    } else { lCard.style.display = "none"; }

    document.getElementById("b2bHdrAction").textContent = (secIdx++) + ". Matriz de Acción Organizacional 30-60-90 Días (ISO 45003:2021)";
    document.getElementById("b2bActionSub").textContent = hasJdrStats
      ? "Generada automáticamente según los 3 drivers Pareto más críticos de tu organización."
      : "La base cargada no incluyó indicadores JD-R con al menos 10 protocolos válidos; se muestran los 3 dominios base ISO 45003:2021.";
    var top3 = hasJdrStats ? analysis.jdrStats.slice(0, 3) : V2.JDR_DRIVERS.slice(0, 3);
    var actRows = [];
    top3.forEach(function(d, i){
      actRows.push('<tr><td><strong>0-30 días</strong></td><td>#' + (i+1) + ' ' + V2.esc(d.shortLabel) + '</td><td>' + V2.esc(d.plan30) + '</td><td>' + V2.esc(d.owner) + '</td><td>' + V2.esc(d.kpi) + '</td></tr>');
      actRows.push('<tr><td><strong>31-60 días</strong></td><td>#' + (i+1) + ' ' + V2.esc(d.shortLabel) + '</td><td>' + V2.esc(d.plan60) + '</td><td>' + V2.esc(d.owner) + '</td><td>' + V2.esc(d.kpi) + '</td></tr>');
    });
    actRows.push('<tr><td><strong>61-90 días</strong></td><td>Re-pulso longitudinal</td><td>Aplicar pulso siguiente con emparejamiento SGIC 0-PII y verificar caída MID (≥ 5,0 pts) y RCI individual.</td><td>Talento Humano / SST</td><td>Participación ≥ 70 % y ΔWB ≤ −5,0 pts</td></tr>');
    document.getElementById("b2bActionHost").innerHTML = '<table><thead><tr><th>Horizonte</th><th>Driver Pareto</th><th>Intervención estructural (ISO 45003)</th><th>Responsable</th><th>KPI verificable</th></tr></thead><tbody>' + actRows.join("") + '</tbody></table>';
  }

  window.loadB2bDemo = function(){
    var sm = document.getElementById("b2bStatusMsg");
    if(!window.BivecCbiV2){ if(sm) sm.textContent = "No se pudo cargar el módulo B2B; recarga la página."; return; }
    ST.b2bSource = "demo";
    var rows = window.BivecCbiV2.generateDemoRows();
    renderB2bDashboard(window.BivecCbiV2.analyzeTeamCohort(rows, 10));
    if(sm) sm.textContent = "Empresa demostrativa cargada (T1: 148 casos · T2: 136 casos · 6 áreas · supresión k ≥ 10 activa).";
  };

  window.handleB2bCsvUpload = function(inp){
    var sm = document.getElementById("b2bStatusMsg");
    if(!inp.files || !inp.files[0]) return;
    if(!window.BivecCbiV2){ if(sm) sm.textContent = "No se pudo cargar el módulo B2B; recarga la página."; inp.value = ""; return; }
    var rd = new FileReader();
    rd.onload = function(){
      var rows = window.BivecCbiV2.parseTeamCsv(rd.result, "T1");
      inp.value = "";
      if(!rows.length){ if(sm) sm.textContent = "No se detectaron filas válidas en el CSV."; return; }
      ST.b2bSource = "csv";
      var an = window.BivecCbiV2.analyzeTeamCohort(rows, 10);
      renderB2bDashboard(an);
      if(sm) sm.textContent = an.overall.suppressed
        ? "CSV procesado localmente: menos de 10 protocolos válidos (supresión total k ≥ 10 activada)."
        : ("CSV procesado localmente (0 bytes subidos): " + an.overall.n + " protocolos válidos en " + an.areas.length + " áreas.");
    };
    rd.readAsText(inp.files[0], "utf-8");
  };

  async function checkCbiB2bPaidAsync(cohortFingerprint){
    if(ST.panelData){
      var ent = ST.panelData.entitlements || {}, st0 = ST.panelData.study || {}, ws0 = ST.panelData.workspace_defaults || {};
      return Boolean(ent.zip_bulk || st0.tier === "pro" || st0.tier === "study_pass" || ws0.plan === "pro");
    }
    var sess = getSessTok();
    if(!sess) return false;
    try {
      var r = await fetch(API_BASE + "/api/billing/consume-credit", {
        method: "POST",
        headers: { "Authorization": "Bearer " + sess, "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "cbi_b2b", fingerprint: String(cohortFingerprint || "b2b").slice(0, 64) }),
        cache: "no-store"
      });
      var d = await r.json().catch(function(){ return {}; });
      return Boolean(r.ok && d.ok && d.unlocked);
    } catch(e){ return false; }
  }

  function extractCbiScore(sj, row, upperKey, lowerKey, fallbackCol){
    if(sj && sj[upperKey] != null && Number.isFinite(Number(sj[upperKey]))) return Number(sj[upperKey]);
    if(sj && sj[lowerKey] != null && Number.isFinite(Number(sj[lowerKey]))) return Number(sj[lowerKey]);
    var fb = row && row[fallbackCol];
    if(fb != null && Number(fb) >= 0) return Number(fb);
    return null;
  }
  function normalizeJdrMap(rawJdr){
    var out = {};
    if(Array.isArray(rawJdr)){
      ["jdr1","jdr2","jdr3","jdr4","jdr5","jdr6"].forEach(function(k, idx){
        var v = rawJdr[idx];
        if(v != null && Number.isFinite(Number(v)) && Number(v) >= 1 && Number(v) <= 5) out[k] = Number(v);
      });
    } else if(rawJdr && typeof rawJdr === "object"){
      ["jdr1","jdr2","jdr3","jdr4","jdr5","jdr6"].forEach(function(k){
        var v = rawJdr[k];
        if(v != null && Number.isFinite(Number(v)) && Number(v) >= 1 && Number(v) <= 5) out[k] = Number(v);
      });
    }
    return out;
  }

  window.downloadB2bExecutiveDocx = async function(){
    var sm = document.getElementById("b2bStatusMsg");
    if(!ST.b2bAnalysis || !window.BivecCbiV2){ if(sm) sm.textContent = "Carga una base con ≥ 10 protocolos válidos antes de descargar."; return; }
    if(ST.b2bAnalysis.overall && ST.b2bAnalysis.overall.suppressed){ if(sm) sm.textContent = "Informe bloqueado: se requieren ≥ 10 protocolos válidos (privacidad 0 PII)."; return; }
    if(ST.b2bSource !== "demo"){
      var fp = ((document.getElementById("b2bOrgName")||{}).value || "ORG") + "|" + Number(ST.b2bAnalysis.overall.n || 0) + "|" + (ST.b2bAnalysis.areas ? ST.b2bAnalysis.areas.length : 0);
      var isPaid = await checkCbiB2bPaidAsync(fp);
      if(!isPaid){
        if(!window.BivecPaywall){ if(sm) sm.textContent = "No se pudo cargar el módulo de verificación de plan. Recarga la página."; return; }
        var tok = "";
        try { tok = ST.panelKey || sessionStorage.getItem("cbi_key_" + ST.panelCode) || getSessTok() || ""; } catch(e){}
        window.BivecPaywall.open({
          trigger: "b2b_burnout_docx",
          preferredPlan: "study_pass",
          authToken: tok,
          studyCode: ST.panelCode || "",
          studyTitle: (document.getElementById("b2bOrgName")||{}).value || "Pulso Organizacional CBI-19",
          totalN: Number(ST.b2bAnalysis.overall.n || 0),
          workspacePlan: "free",
          onUnlocked: function(){
            if(ST.panelCode) loadCbiEvaluatorPanel();
            window.downloadB2bExecutiveDocx();
          }
        });
        return;
      }
    }
    var orgLabel = (document.getElementById("b2bOrgName")||{}).value || "Organización Evaluada";
    if(ST.b2bSource === "demo" && !/demo/i.test(orgLabel)) orgLabel = orgLabel + " (Muestra Demo)";
    window.BivecCbiV2.downloadExecutiveTeamDocx(ST.b2bAnalysis, {
      orgName: orgLabel,
      waveTitle: (document.getElementById("b2bWaveTitle")||{}).value || "Pulso Organizacional",
      regCountry: (document.getElementById("b2bRegCountry")||{}).value || "INT"
    });
    if(sm) sm.textContent = "Informe Ejecutivo de Equipo (.docx) descargado con gráficos embebidos y privacidad k ≥ 10.";
  };

  // =========================================================================
  // PANEL DEL EVALUADOR (?panel=CODE · PARIDAD 1:1 CON BIG FIVE)
  // =========================================================================
  var _cbiPanelTab = "summary";
  var _cbiRespFilter = "all";
  var _cbiCurProtoId = 0;

  function getCbiAuthHeaders(){
    var tok = "";
    try { tok = ST.panelKey || sessionStorage.getItem("cbi_key_" + ST.panelCode) || getSessTok() || ""; } catch(e){}
    return tok ? { "Authorization": "Bearer " + tok } : {};
  }
  function getCbiAuthTok(){
    var tok = "";
    try { tok = ST.panelKey || sessionStorage.getItem("cbi_key_" + ST.panelCode) || getSessTok() || ""; } catch(e){}
    return tok;
  }
  function cbiPartnerMeta(instId){
    if(window.BivecPanelPartner && typeof window.BivecPanelPartner.meta === "function") return window.BivecPanelPartner.meta(instId);
    if(instId === "bf-es-1.3") return { base: "/test-big-five-es/", short: "Big Five", tag: "BF-ES" };
    if(instId === "onet-mini-ip-es-1.0") return { base: "/test-orientacion-vocacional/", short: "Orientación Vocacional", tag: "HOLLAND" };
    if(instId === "cbi-19-es-1.0") return { base: "/test-burnout-cbi/", short: "Burnout CBI-19", tag: "CBI-19" };
    return { base: "/test-phq-gad-es/", short: "Depresión / Ansiedad", tag: "PHQ/GAD" };
  }
  function cbiPartnerBase(instId){ return cbiPartnerMeta(instId).base; }
  function cbiPartnerLbl(instId){ return cbiPartnerMeta(instId).short; }
  function isCbiPanelPro(d){
    if(!d) return false;
    var ent = d.entitlements || {}, st0 = d.study || {}, ws0 = d.workspace_defaults || {};
    return Boolean(ent.zip_bulk || st0.tier === "pro" || st0.tier === "study_pass" || ws0.plan === "pro");
  }
  function cbiIcons(){
    if(window.BivecPanelPartner && window.BivecPanelPartner.ICONS) return window.BivecPanelPartner.ICONS;
    return {
      refresh: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
      gear: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
      send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
      copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      xls: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
      lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
    };
  }

  window.manualRefreshCbiPanel = async function(btn){
    if(btn) btn.classList.add("spinning");
    try { await loadCbiEvaluatorPanel({ userTriggered: true, silent: ST.viewingFromPanel }); }
    finally { if(btn) setTimeout(function(){ btn.classList.remove("spinning"); }, 420); }
  };

  window.openCbiPaywall = function(trigger){
    if(!window.BivecPaywall){ showToast("No se pudo cargar el módulo de planes.", true); return; }
    var st = (ST.panelData && ST.panelData.study) || {};
    var kpi = (ST.panelData && ST.panelData.kpi) || {};
    window.BivecPaywall.open({
      trigger: trigger || "study_cap",
      preferredPlan: "study_pass",
      authToken: getCbiAuthTok(),
      studyCode: ST.panelCode || st.code || "",
      studyTitle: st.title || ST.panelCode || "Evaluación CBI-19",
      totalN: Number(kpi.total_n || 0),
      workspacePlan: isCbiPanelPro(ST.panelData) ? "pro" : "free",
      onUnlocked: function(){ _cbiServerProCache = null; loadCbiEvaluatorPanel({ silent: false }); }
    });
  };

  window.loadCbiEvaluatorPanel = async function(opts){
    opts = opts || {};
    var host = document.getElementById("scrPanel");
    if(!host || !ST.panelCode) return;
    if(!opts.silent){
      showScreen("scrPanel");
      host.innerHTML = '<div class="rep-banner"><div class="skel" style="height:22px;width:54%;"></div><div class="skel" style="height:14px;width:36%;"></div><div class="skel" style="height:44px;width:100%;"></div></div>';
    }
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode) + "/summary", { headers: getCbiAuthHeaders(), cache: "no-store" });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok){
        if(!opts.silent){
          host.innerHTML = '<div class="rep-banner">'
            + '<h2 class="rep-h1">Acceso restringido a este panel</h2>'
            + '<p style="font-size:0.86rem;color:var(--muted);margin:0;">' + _escH(d.error || "Inicia sesión en Mi cuenta o abre el enlace privado con tu llave (#key=...).") + '</p>'
            + '<div class="btn-row"><a class="btn btn-sm" href="../app/" rel="nofollow">Iniciar sesión en Mi cuenta →</a><a class="btn btn-ghost btn-sm" href="./">Ir al test público</a></div></div>';
        }
        return;
      }
      ST.panelData = d;
      if(opts.userTriggered) showToast("Actualizado");
      var st = d.study || {};
      var recent = d.recent || [];
      if(ST.panelProto > 0 && recent.some(function(x){ return Number(x.id) === ST.panelProto; })){
        var pidTarget = ST.panelProto; ST.panelProto = 0;
        openCbiPanelProtocol(pidTarget);
        return;
      }
      if(/^IND-/i.test(st.code || ST.panelCode) && recent.length > 0 && !ST._skipIndAutoOpen && !opts.silent){
        openCbiPanelProtocol(recent[0].id);
        return;
      }
      if(!(opts.silent && ST.viewingFromPanel)) renderCbiPanelDashboard();
    } catch(e){
      if(!opts.silent){
        host.innerHTML = '<div class="rep-banner"><h2 class="rep-h1">Sin conexión</h2><p style="font-size:0.85rem;color:var(--muted);margin:0;">No se pudo conectar con api.somosbivec.com. Recarga la página.</p></div>';
      }
    }
  };

  window.setCbiPanelTab = function(tab, filterOpt){
    _cbiPanelTab = (tab === "responses") ? "responses" : "summary";
    var sumEl = document.getElementById("cbiPanelTabSummary");
    var respEl = document.getElementById("cbiPanelTabResponses");
    if(sumEl) sumEl.style.display = _cbiPanelTab === "summary" ? "block" : "none";
    if(respEl) respEl.style.display = _cbiPanelTab === "responses" ? "block" : "none";
    document.querySelectorAll("#scrPanel .panel-seg-btn").forEach(function(b){ b.classList.toggle("active", b.dataset.ptab === _cbiPanelTab); });
    if(filterOpt) setCbiRespFilter(filterOpt);
  };

  window.setCbiRespFilter = function(f){
    _cbiRespFilter = f || "all";
    document.querySelectorAll("#scrPanel .resp-tab").forEach(function(b){ b.classList.toggle("active", b.dataset.rf === _cbiRespFilter); });
    applyCbiRespFilters();
  };

  window.applyCbiRespFilters = function(){
    var inp = document.getElementById("cbiRespSearch");
    var q = inp ? inp.value.trim().toLowerCase() : "";
    var visible = 0;
    document.querySelectorAll("#scrPanel .resp-item-row, #scrPanel .resp-item-card").forEach(function(el){
      var ok = el.dataset.valid === "1";
      var al = el.dataset.alert === "1";
      var txt = el.dataset.q || "";
      var matchF = (_cbiRespFilter === "all") || (_cbiRespFilter === "valid" && ok) || (_cbiRespFilter === "alert" && al) || (_cbiRespFilter === "flagged" && !ok);
      var matchQ = !q || txt.indexOf(q) !== -1;
      var show = matchF && matchQ;
      el.style.display = show ? "" : "none";
      if(show && el.classList.contains("resp-item-row")) visible++;
    });
    var emptyEl = document.getElementById("cbiRespEmptyFilter");
    var totalRows = document.querySelectorAll("#scrPanel .resp-item-row").length;
    if(emptyEl) emptyEl.style.display = (totalRows > 0 && visible === 0) ? "block" : "none";
  };

  function renderCbiPanelDashboard(){
    var host = document.getElementById("scrPanel");
    var d = ST.panelData;
    if(!host || !d) return;
    var st = d.study || {}, kpi = d.kpi || {}, bat = d.battery || null, recent = d.recent || [];
    var ic = cbiIcons();
    var isInd = /^IND-/i.test(st.code || ST.panelCode);
    var pid = isInd ? (st.code || "").replace(/^IND-/i, "") : "";
    var shareCode = (bat && bat.role === "stage2" && bat.partner_code) ? bat.partner_code : (st.code || ST.panelCode);
    var shareBase = (bat && bat.role === "stage2" && bat.partner_instrument_id) ? (location.origin + cbiPartnerBase(bat.partner_instrument_id)) : (location.origin + "/test-burnout-cbi/");
    var partUrl = shareBase + "?estudio=" + encodeURIComponent(shareCode) + (pid ? ("&pid=" + encodeURIComponent(pid)) : "");
    var directUrl = partUrl + "&directo=1";
    var pMeta = (bat && bat.partner_instrument_id) ? cbiPartnerMeta(bat.partner_instrument_id) : null;
    var waMsg = bat && pMeta
      ? ("Hola, te comparto tu enlace para completar la evaluación Burnout CBI-19 + " + pMeta.short + " (confidencial y sin datos personales): " + partUrl)
      : ("Hola, te comparto el enlace para completar el Test de Burnout Laboral CBI-19 (3 min, confidencial y sin datos personales): " + partUrl);
    var waUrl = "https://wa.me/?text=" + encodeURIComponent(waMsg);
    var hasSess = Boolean(getSessTok());
    var isPro = isCbiPanelPro(d);

    var topBar =
      '<div class="panel-top-bar">'
      + (hasSess
          ? '<a class="panel-back-link" href="../app/" rel="nofollow">← Mis evaluaciones</a>'
          : '<a class="btn btn-sm" style="min-height:36px;" href="../app/?mode=register&claim=' + encodeURIComponent(st.code) + (ST.panelKey ? ('#key=' + encodeURIComponent(ST.panelKey)) : '') + '" rel="nofollow">Guardar en mi cuenta</a>')
      + '<div class="panel-top-icons">'
      + '<button type="button" class="icon-sq-btn" onclick="manualRefreshCbiPanel(this)" title="Actualizar respuestas" aria-label="Actualizar respuestas">' + ic.refresh + '</button>'
      + '<button type="button" class="icon-sq-btn" onclick="openCbiPanelSettings()" title="Ajustes de evaluación" aria-label="Ajustes de evaluación">' + ic.gear + '</button>'
      + '</div></div>';

    var statusSwitch =
      '<button type="button" class="status-switch' + (st.is_open ? ' is-open' : '') + '" role="switch" aria-checked="' + (st.is_open ? 'true' : 'false') + '" onclick="toggleCbiStudyOpen(this)">'
      + '<span class="ss-dot"></span><span>' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</span>'
      + '<span class="ss-track" aria-hidden="true"><span class="ss-thumb"></span></span></button>';

    var batBar = "";
    if(bat && bat.partner_code){
      var pHref = cbiPartnerBase(bat.partner_instrument_id) + "?panel=" + encodeURIComponent(bat.partner_code);
      batBar = '<div class="bat-stage-bar">'
        + '<span class="bat-stage-btn active">' + (bat.role === "stage2" ? "2" : "1") + '. Burnout CBI-19 <span class="bat-stage-tag">' + (kpi.total_n || 0) + '</span></span>'
        + '<a class="bat-stage-btn" href="' + _escH(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + _escH(cbiPartnerLbl(bat.partner_instrument_id)) + ' <span class="bat-stage-tag">' + Number(bat.partner_total_n || 0) + '</span></a>'
        + '</div>';
    }

    // 1. VISTA INDIVIDUAL (1 PERSONA · CLON VISUAL 1:1 DE BIG FIVE)
    if(isInd){
      var firstId = recent.length ? Number(recent[0].id) : 0;
      host.innerHTML = topBar + batBar
        + '<div class="rep-banner">'
        + '<div style="width:100%;">'
        + '<h2 class="rep-h1">' + _escH(st.title || st.code) + '</h2>'
        + '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">'
        + '<span class="inst-meta-pill">' + (bat && pMeta ? ('2 tests unidos · CBI-19 + ' + _escH(pMeta.tag)) : 'Burnout Laboral · CBI-19') + '</span>'
        + statusSwitch
        + '<span style="font-size:0.8rem;color:' + ((kpi.total_n || 0) > 0 ? 'var(--ok)' : 'var(--muted)') + ';font-weight:600;">' + ((kpi.total_n || 0) > 0 ? '● Completada' : 'Pendiente') + '</span>'
        + '</div></div>'
        + '<div class="panel-actions">'
        + ((kpi.total_n || 0) > 0 && firstId
            ? '<button type="button" class="btn btn-primary-act" onclick="openCbiPanelProtocol(' + firstId + ')">' + ic.doc + '<span>Abrir informe (Word, PDF y Excel)</span></button>'
            : '<a class="btn btn-primary-act" href="' + _escH(directUrl) + '">' + ic.play + '<span>Aplicar aquí</span></a>'
              + '<a class="btn btn-soft btn-sec-act" href="' + _escH(waUrl) + '" target="_blank" rel="noopener noreferrer">' + ic.send + '<span>WhatsApp</span></a>'
              + '<button type="button" class="btn btn-ghost btn-sec-act" data-copy-url="' + _escH(partUrl) + '" onclick="copyCbiText(this)">' + ic.copy + '<span>Copiar enlace</span></button>')
        + '</div>'
        + (!bat ? '<div style="padding-top:0.7rem;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;width:100%;"><span style="font-size:0.78rem;color:var(--muted);">¿Aplicar también <strong>otro instrumento</strong> (Big Five, PHQ/GAD o Vocacional) a esta persona?</span><button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.76rem;" onclick="openCbiAttachPartnerModal(' + ((kpi.total_n || 0) > 0 ? 'true' : 'false') + ')">+ Agregar otro test (Gratis)</button></div>' : '')
        + '</div>'
        + '<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:13px;padding:1rem 1.15rem;font-size:0.83rem;color:var(--muted);line-height:1.5;box-shadow:0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -2px rgba(15,23,42,0.03);">'
        + ((kpi.total_n || 0) > 0
            ? '<strong style="color:var(--ink);">Respuestas listas.</strong> Abre el informe para descargar el reporte en Word (.docx), PDF A4 o Excel.'
            : (bat && pMeta ? ('Este enlace ya une ambos tests seguidos con el mismo código anónimo.') : 'El informe Word, el PDF A4 y el Excel se activan automáticamente en cuanto la persona termine.'))
        + '</div>';
      return;
    }

    // 2. VISTA GRUPAL (CLON VISUAL Y FUNCIONAL 1:1 DE BIG FIVE)
    var pbArr = [], wbArr = [], cbArr = [], alertCnt = 0;
    var parsedRows = recent.map(function(row){
      var sj = null;
      if(row.scores_json){ try { sj = typeof row.scores_json === "string" ? JSON.parse(row.scores_json) : row.scores_json; } catch(e){} }
      var pb = extractCbiScore(sj, row, "PB", "pb", "t_n");
      var wb = extractCbiScore(sj, row, "WB", "wb", "t_e");
      var cb = extractCbiScore(sj, row, "CB", "cb", "t_o");
      var ok = row.normative_tier !== "quarantine";
      var isAlert = Boolean(pb != null && pb >= 75);
      if(pb != null && ok) pbArr.push(pb);
      if(isAlert) alertCnt++;
      if(wb != null && ok) wbArr.push(wb);
      if(cb != null && ok) cbArr.push(cb);
      return { raw: row, sj: sj || {}, pb: pb, wb: wb, cb: cb, ok: ok, isAlert: isAlert };
    });
    var avg = function(a){ return a.length ? rhu1(a.reduce(function(x,y){ return x+y; }, 0) / a.length) : null; };
    var mPB = avg(pbArr), mWB = avg(wbArr), mCB = avg(cbArr);
    var totalN = Number(kpi.total_n || 0), validN = Number(kpi.valid_n || 0), flagN = Number(kpi.flagged_n || 0);
    var validPct = totalN ? ((validN / totalN) * 100).toFixed(1).replace(".", ",") : "0,0";
    var capN = Number(st.max_export_rows || 200);

    var snapHtml = "";
    if(totalN > 0 && parsedRows.length){
      var barRow = function(lbl, val, extraTxt){
        if(val === null) return '<div class="snap-row"><div class="snap-head"><strong>' + lbl + '</strong><span style="color:var(--muted);">Sin datos / omitida</span></div><div class="snap-track"><div class="snap-mk" style="left:50%;"></div><div class="snap-mk" style="left:75%;"></div></div></div>';
        var bCol = val >= 75 ? "#991B1B" : (val >= 50 ? "#B45309" : "#0F766E");
        var bLbl = val >= 75 ? "Alto" : (val >= 50 ? "Moderado" : "Bajo");
        return '<div class="snap-row"><div class="snap-head"><strong>' + lbl + '</strong><span style="font-variant-numeric:tabular-nums;"><strong style="color:' + bCol + ';">' + bLbl + ' · ' + fmt1(val) + ' / 100</strong>' + (extraTxt ? (' <span style="color:var(--muted);">· ' + extraTxt + '</span>') : '') + '</span></div>'
          + '<div class="snap-track"><div class="snap-fill" style="width:' + Math.max(2, Math.min(100, val)).toFixed(1) + '%;background:' + bCol + ';"></div><div class="snap-mk" style="left:50%;" title="Corte riesgo 50"></div><div class="snap-mk" style="left:75%;" title="Corte prioridad 75"></div></div></div>';
      };
      snapHtml = '<div class="snap-card">'
        + '<div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.85rem;">'
        + '<strong style="font-size:0.9rem;color:var(--ink);">Perfil del grupo (3 subescalas independientes · 0 a 100)</strong>'
        + '<span style="font-size:0.75rem;color:var(--muted);">' + validN + ' válidas · líneas en 50 (riesgo) y 75 (prioridad)</span>'
        + '</div>'
        + barRow("PB · Desgaste Personal", mPB, alertCnt > 0 ? (alertCnt + " alerta PB ≥ 75") : "")
        + barRow("WB · Desgaste Laboral", mWB, "")
        + barRow("CB · Desgaste Clientes", mCB, cbArr.length ? (cbArr.length + " con público") : "")
        + '</div>';
    } else {
      snapHtml = '<div class="snap-card" style="text-align:center;color:var(--muted);padding:1.6rem 1rem;font-size:0.85rem;">Cuando llegue la primera respuesta, verás aquí el perfil del grupo (PB, WB y CB) y podrás abrir la Suite Ejecutiva B2B y descargar el Excel.</div>';
    }

    var deskRows = !parsedRows.length
      ? '<tr><td colspan="7" style="text-align:center;padding:1.6rem;color:var(--muted);">Aún no hay respuestas. Envía el enlace para comenzar.</td></tr>'
      : parsedRows.map(function(x){
          var r = x.raw;
          var pidRaw = (r.participant_code || "").trim();
          var dispPid = (window.BivecLocalRoster && pidRaw) ? window.BivecLocalRoster.formatDisplay(pidRaw) : (pidRaw || ("ID-" + r.id));
          var areaTxt = x.sj.org_area || "General";
          var dt = r.created_at ? new Date(r.created_at * 1000).toLocaleDateString("es-ES", {day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}) : "";
          var qStr = _escH((dispPid + " " + areaTxt + " " + (x.isAlert ? "alerta pb75" : "")).toLowerCase());
          var stBadge = x.isAlert ? '<span class="pill p-high" style="margin:0;">Alerta PB ≥ 75</span>' : (x.ok ? '<span class="badge-done">Completa</span>' : '<span class="badge-rev">Revisar</span>');
          return '<tr class="resp-item-row" data-valid="' + (x.ok ? '1' : '0') + '" data-alert="' + (x.isAlert ? '1' : '0') + '" data-q="' + qStr + '">'
            + '<td><strong>' + _escH(dispPid) + '</strong><div style="font-size:0.73rem;color:var(--muted);">' + _escH(areaTxt) + '</div></td>'
            + '<td style="white-space:nowrap;color:var(--muted);">' + _escH(dt) + '</td>'
            + '<td style="font-variant-numeric:tabular-nums;"><strong>' + fmt1(x.pb) + '</strong></td>'
            + '<td style="font-variant-numeric:tabular-nums;"><strong>' + fmt1(x.wb) + '</strong></td>'
            + '<td style="font-variant-numeric:tabular-nums;">' + (x.cb != null ? fmt1(x.cb) : 'N/A') + '</td>'
            + '<td>' + stBadge + '</td>'
            + '<td style="text-align:right;white-space:nowrap;"><button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;padding:0 0.65rem;font-size:0.78rem;" onclick="openCbiPanelProtocol(' + Number(r.id) + ')">Informe ›</button></td></tr>';
        }).join("");

    var mobCards = !parsedRows.length
      ? '<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:12px;text-align:center;color:var(--muted);padding:1.4rem;font-size:0.84rem;">Aún no hay respuestas. Envía el enlace para comenzar.</div>'
      : parsedRows.map(function(x){
          var r = x.raw;
          var pidRaw = (r.participant_code || "").trim();
          var dispPid = (window.BivecLocalRoster && pidRaw) ? window.BivecLocalRoster.formatDisplay(pidRaw) : (pidRaw || ("ID-" + r.id));
          var areaTxt = x.sj.org_area || "General";
          var qStr = _escH((dispPid + " " + areaTxt + " " + (x.isAlert ? "alerta pb75" : "")).toLowerCase());
          return '<button type="button" class="resp-card-tap resp-item-card" data-valid="' + (x.ok ? '1' : '0') + '" data-alert="' + (x.isAlert ? '1' : '0') + '" data-q="' + qStr + '" onclick="openCbiPanelProtocol(' + Number(r.id) + ')">'
            + '<div style="min-width:0;flex:1;"><div style="display:flex;align-items:center;gap:0.45rem;margin-bottom:0.2rem;flex-wrap:wrap;"><strong style="font-size:0.92rem;color:var(--ink);">' + _escH(dispPid) + '</strong>'
            + (x.isAlert ? '<span class="pill p-high" style="margin:0;font-size:0.7rem;">PB ≥ 75</span>' : (x.ok ? '' : '<span class="badge-rev">Revisar</span>'))
            + '</div><div style="font-size:0.77rem;color:var(--muted);">' + _escH(areaTxt) + ' · PB ' + fmt1(x.pb) + ' · WB ' + fmt1(x.wb) + ' · CB ' + (x.cb!=null?fmt1(x.cb):'N/A') + '</div></div>'
            + '<span style="color:#94a3b8;font-size:1.25rem;line-height:1;flex-shrink:0;">›</span></button>';
        }).join("");

    var consortTxt = "Se recolectaron N = " + totalN + " protocolos mediante el Copenhagen Burnout Inventory en español (CBI-19; Kristensen et al., 2005; Molinero Ruiz et al., 2013; Manual BIVEC-MT-04 v2.0). Aplicando controles automáticos de calidad (duración, rachas idénticas y paradata), la muestra analítica válida quedó conformada por n = " + validN + " protocolos (" + validPct + " %)." + (alertCnt > 0 ? (" Se detectaron " + alertCnt + " casos en prioridad alta de Desgaste Personal (PB ≥ 75), activando canales preventivos confidenciales.") : "");
    var showFilters = (flagN > 0 || alertCnt > 0) && totalN > 1;
    var showSearch = totalN > 3;

    host.innerHTML = topBar + batBar
      + '<div class="rep-banner">'
      + '<div style="width:100%;">'
      + '<h2 class="rep-h1">' + _escH(st.title || st.code) + '</h2>'
      + '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">'
      + '<span class="inst-meta-pill">Burnout Laboral · CBI-19</span>'
      + statusSwitch
      + '</div>'
      + '<div class="hero-kpi-line">'
      + '<span class="hero-kpi-num">' + totalN + '</span>'
      + '<span class="hero-kpi-cap">' + (totalN === 1 ? 'respuesta' : 'respuestas') + ' de ' + capN + ' personas</span>'
      + (!isPro && capN <= 200 ? '<button type="button" class="hero-upgrade-chip" onclick="openCbiPaywall(\'study_cap\')">+ Ampliar a 500</button>' : '')
      + (alertCnt > 0 ? '<button type="button" class="hero-flag-chip err" onclick="setCbiPanelTab(\'responses\',\'alert\')">' + alertCnt + ' alerta PB ≥ 75 ›</button>' : '')
      + (flagN > 0 ? '<button type="button" class="hero-flag-chip" onclick="setCbiPanelTab(\'responses\',\'flagged\')">' + flagN + ' por revisar ›</button>' : '')
      + '</div></div>'
      + '<div class="panel-actions ' + (totalN > 0 ? 'grp-bar' : 'pair-equal') + '">'
      + (totalN > 0
          ? '<button type="button" class="btn btn-primary-act" onclick="openPanelInB2bSuite()">' + ic.doc + '<span>Suite Ejecutiva B2B (Mapa + Word)</span></button>'
            + '<button type="button" class="btn btn-soft btn-sec-act" onclick="exportCbiPanelExcel()">' + ic.xls + '<span>Excel del grupo</span></button>'
          : '<a class="btn btn-primary-act" href="' + _escH(waUrl) + '" target="_blank" rel="noopener noreferrer">' + ic.send + '<span>WhatsApp</span></a>'
            + '<button type="button" class="btn btn-soft btn-sec-act" data-copy-url="' + _escH(partUrl) + '" onclick="copyCbiText(this)">' + ic.copy + '<span>Copiar enlace</span></button>'
            + '<div class="locked-acts-row">'
            + '<button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">' + ic.lock + '<span>Suite Ejecutiva B2B (Word)</span></button>'
            + '<button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">' + ic.lock + '<span>Excel del grupo</span></button>'
            + '</div><p class="locked-hint">El informe ejecutivo B2B y el Excel se habilitan automáticamente al recibir la primera respuesta.</p>')
      + '</div></div>'

      + (totalN > 0 ? '<div class="link-strip" style="display:' + (st.is_open ? 'flex' : 'none') + ';"><div class="link-strip-txt">Enlace del test<span class="link-strip-sub">' + (hasSess ? 'Guardado en tu cuenta · 0 PII' : 'Sin cuenta · activo 12 meses') + '</span></div><div class="link-strip-acts"><button type="button" class="btn btn-ghost" data-copy-url="' + _escH(partUrl) + '" onclick="copyCbiText(this)">' + ic.copy + '<span>Copiar</span></button><a class="btn btn-soft" href="' + _escH(waUrl) + '" target="_blank" rel="noopener noreferrer">' + ic.send + '<span>WhatsApp</span></a></div></div>' : '')

      + '<div class="panel-seg-tabs" role="tablist">'
      + '<button type="button" class="panel-seg-btn' + (_cbiPanelTab === 'summary' ? ' active' : '') + '" data-ptab="summary" onclick="setCbiPanelTab(\'summary\')">Resumen</button>'
      + '<button type="button" class="panel-seg-btn' + (_cbiPanelTab === 'responses' ? ' active' : '') + '" data-ptab="responses" onclick="setCbiPanelTab(\'responses\')">Respuestas (' + totalN + ')</button>'
      + '</div>'

      + '<div id="cbiPanelTabSummary" style="display:' + (_cbiPanelTab === 'summary' ? 'block' : 'none') + ';">'
      + (totalN > 0 ? '<div class="funnel-strip"><span>Enlace enviado</span><span>→</span><span><strong>' + totalN + '</strong> completaron</span><span>·</span><span><strong>' + validN + '</strong> válidas (' + validPct + ' %)</span></div>' : '')
      + snapHtml
      + '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem;">'
      + '<button type="button" class="btn btn-soft btn-sm" onclick="openCbiPanelConsent()">Consentimiento informado</button>'
      + '<button type="button" class="btn btn-soft btn-sm" ' + (totalN === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;" title="Disponible al recibir la primera respuesta"' : 'onclick="openCbiPanelCert()"') + '>Certificado de aplicación</button>'
      + (window.BivecLocalRoster ? '<button type="button" class="btn btn-soft btn-sm" data-roster-code="' + _escH(st.code) + '" data-roster-url="' + _escH(partUrl) + '" onclick="openCbiLocalRoster(this)">' + (window.BivecLocalRoster.count() > 0 ? ('Lista de nombres (' + window.BivecLocalRoster.count() + ' cargados)') : 'Lista de nombres (privada)') + '</button>' : '')
      + '<button type="button" class="btn btn-ghost btn-sm" onclick="openCbiPanelApa()">Cita APA 7 para tesis</button>'
      + (!bat ? '<button type="button" class="btn btn-ghost btn-sm" onclick="openCbiAttachPartnerModal(false)">+ Agregar otro test</button>' : '')
      + '</div>'
      + (!/^IND-/i.test(ST.panelCode || "") && window.BivecGroupNetwork ? window.BivecGroupNetwork.renderCardHtml({
          containerId: "cbiGroupNetCard",
          totalN: totalN,
          title: "Red de Síntomas Puente Burnout CBI-19 (Estándar BIVEC-PSY)",
          subtitle: "Identifica qué reactivo actúa como puente entre desgaste personal (PB), laboral (WB) y con clientes/usuarios (CB) mediante EBICglasso."
        }) : '')
      + '<details class="adv-disc" style="margin-top:0.65rem;padding:0.7rem 0.9rem;"><summary>Texto para tesis y trazabilidad</summary><div style="margin-top:0.65rem;color:var(--ink);font-size:0.81rem;line-height:1.55;">'
      + (totalN > 0 ? '<div id="cbiConsortText" style="margin-bottom:0.6rem;">' + _escH(consortTxt) + '</div><div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;"><button type="button" class="btn btn-ghost btn-sm" onclick="copyCbiElem(\'cbiConsortText\', this)">Copiar resumen</button></div>' : '')
      + '<div style="color:var(--muted);font-size:0.77rem;">Arquitectura 0 PII y supresión k ≥ 10 en informes de equipo. El certificado verificable con QR y el Excel incluyen trazabilidad de consentimiento informado.</div></div></details>'
      + '</div>'

      + '<div id="cbiPanelTabResponses" style="display:' + (_cbiPanelTab === 'responses' ? 'block' : 'none') + ';">'
      + ((showFilters || showSearch) ? '<div class="resp-toolbar">'
        + (showFilters ? '<div class="resp-tabs" role="tablist" aria-label="Filtrar respuestas">'
          + '<button type="button" class="resp-tab' + (_cbiRespFilter === 'all' ? ' active' : '') + '" data-rf="all" onclick="setCbiRespFilter(\'all\')">Todas (' + totalN + ')</button>'
          + '<button type="button" class="resp-tab' + (_cbiRespFilter === 'valid' ? ' active' : '') + '" data-rf="valid" onclick="setCbiRespFilter(\'valid\')">Completas (' + validN + ')</button>'
          + (alertCnt > 0 ? '<button type="button" class="resp-tab' + (_cbiRespFilter === 'alert' ? ' active' : '') + '" data-rf="alert" onclick="setCbiRespFilter(\'alert\')">Alerta PB ≥ 75 (' + alertCnt + ')</button>' : '')
          + (flagN > 0 ? '<button type="button" class="resp-tab' + (_cbiRespFilter === 'flagged' ? ' active' : '') + '" data-rf="flagged" onclick="setCbiRespFilter(\'flagged\')">Revisar (' + flagN + ')</button>' : '')
          + '</div>' : '')
        + (showSearch ? '<input id="cbiRespSearch" class="resp-search" type="search" placeholder="Buscar código o área..." oninput="applyCbiRespFilters()" />' : '')
        + '</div>' : '')
      + '<div class="tbl-wrap panel-tbl-wrap"><table><thead><tr><th>Participante / Área</th><th>Fecha</th><th>PB</th><th>WB</th><th>CB</th><th>Estado</th><th style="text-align:right;">Informe</th></tr></thead><tbody>' + deskRows + '</tbody></table></div>'
      + '<div class="mob-resp-list">' + mobCards + '</div>'
      + '<div id="cbiRespEmptyFilter" class="resp-empty-filter">No hay respuestas que coincidan con este filtro.</div>'
      + '</div>';
    applyCbiRespFilters();
    if (!/^IND-/i.test(ST.panelCode || "") && window.BivecGroupNetwork) {
      window.BivecGroupNetwork.wireCard("cbiGroupNetCard", {
        family: "cbi-19",
        exportUrl: API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode) + "/export",
        headers: getCbiAuthHeaders()
      });
    }
  }

  window.backToCbiPanel = function(){
    ST.viewingFromPanel = false;
    ST._skipIndAutoOpen = true;
    showScreen("scrPanel");
    renderCbiPanelDashboard();
  };

  window.openCbiLocalRoster = function(btn){
    if(!btn || !btn.dataset) return;
    if(window.BivecLocalRoster && window.BivecLocalRoster.openLoadModal){
      window.BivecLocalRoster.openLoadModal({ studyCode: btn.dataset.rosterCode || "", studyUrl: btn.dataset.rosterUrl || "", onLoaded: function(){ renderCbiPanelDashboard(); } });
    }
  };

  window.openCbiAttachPartnerModal = function(isCompleted){
    if(!ST.panelCode) return;
    if(window.BivecPanelPartner && typeof window.BivecPanelPartner.openAttachModal === "function"){
      var isIndNow = /^IND-/i.test(ST.panelCode);
      var pid = isIndNow ? ST.panelCode.replace(/^IND-/i, "") : "";
      window.BivecPanelPartner.openAttachModal({
        currentInstrumentId: "cbi-19-es-1.0",
        studyCode: ST.panelCode,
        authToken: getCbiAuthTok(),
        apiBase: API_BASE,
        isCompleted: Boolean(isIndNow && isCompleted),
        isGroup: !isIndNow,
        isPro: isCbiPanelPro(ST.panelData),
        onProRequired: function(){ openCbiPaywall("study_cap"); },
        participantCode: pid,
        onToast: function(m, isErr){ showToast(m, isErr); },
        onAttached: async function(){
          await loadCbiEvaluatorPanel({ silent: ST.viewingFromPanel });
          if(ST.viewingFromPanel && _cbiCurProtoId) openCbiPanelProtocol(_cbiCurProtoId);
        }
      });
    } else {
      showToast("No se pudo abrir el selector de tests. Recarga la página.", true);
    }
  };

  window.deleteCbiStudy = async function(btn){
    if(!ST.panelCode) return;
    if(btn && btn.dataset.armed !== "1"){
      btn.dataset.armed = "1";
      btn.textContent = "Confirmar eliminación definitiva";
      setTimeout(function(){ if(btn && btn.dataset.armed === "1"){ btn.dataset.armed = ""; btn.textContent = "Eliminar evaluación"; } }, 4500);
      return;
    }
    if(btn){ btn.disabled = true; btn.textContent = "Eliminando..."; }
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode), {
        method: "DELETE",
        headers: getCbiAuthHeaders()
      });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok) throw new Error(d.error || "No se pudo eliminar.");
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e){}
      showToast("Evaluación eliminada");
      location.href = getSessTok() ? "../app/" : "./";
    } catch(e){
      showToast(e.message || "No se pudo eliminar la evaluación.", true);
      if(btn){ btn.disabled = false; btn.dataset.armed = ""; btn.textContent = "Eliminar evaluación"; }
    }
  };

  window.openCbiPanelSettings = function(){
    var st = (ST.panelData && ST.panelData.study) || {};
    document.getElementById("cbiSetName").value = st.title || "";
    document.getElementById("cbiSetInst").value = st.institution || "";
    document.getElementById("cbiSetEval").value = st.report_evaluator || "";
    document.getElementById("cbiSetShowRes").checked = Boolean(st.show_results);
    document.getElementById("cbiSetStatus").textContent = "";
    var delBtn = document.getElementById("cbiSetDelBtn");
    if(delBtn){ delBtn.disabled = false; delBtn.dataset.armed = ""; delBtn.textContent = "Eliminar evaluación"; }
    document.getElementById("panelSettingsModal").classList.add("open");
  };

  window.saveCbiPanelSettings = async function(){
    if(!ST.panelCode) return;
    var btn = document.getElementById("cbiSetSaveBtn");
    var stEl = document.getElementById("cbiSetStatus");
    if(btn){ btn.disabled = true; btn.textContent = "Guardando..."; }
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode), {
        method: "PATCH",
        headers: Object.assign({ "Content-Type": "application/json" }, getCbiAuthHeaders()),
        body: JSON.stringify({
          title: (document.getElementById("cbiSetName").value || "").trim().slice(0, 120),
          institution: (document.getElementById("cbiSetInst").value || "").trim().slice(0, 120),
          report_evaluator: (document.getElementById("cbiSetEval").value || "").trim().slice(0, 100),
          show_results: Boolean(document.getElementById("cbiSetShowRes").checked)
        })
      });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok){ if(stEl) stEl.textContent = d.error || "No se pudo guardar."; return; }
      document.getElementById("panelSettingsModal").classList.remove("open");
      showToast("Configuración guardada");
      loadCbiEvaluatorPanel({ silent: ST.viewingFromPanel });
    } catch(e){ if(stEl) stEl.textContent = "Sin conexión."; }
    finally { if(btn){ btn.disabled = false; btn.textContent = "Guardar cambios"; } }
  };

  window.toggleCbiStudyOpen = async function(btn){
    if(!ST.panelCode || !ST.panelData) return;
    if(btn) btn.disabled = true;
    var nextOpen = !(ST.panelData.study && ST.panelData.study.is_open);
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode), {
        method: "PATCH",
        headers: Object.assign({ "Content-Type": "application/json" }, getCbiAuthHeaders()),
        body: JSON.stringify({ is_open: nextOpen })
      });
      if(!r.ok) throw new Error("HTTP " + r.status);
      showToast(nextOpen ? "Enlace activado" : "Enlace cerrado");
      loadCbiEvaluatorPanel();
    } catch(e){
      showToast("No se pudo cambiar el estado del enlace.", true);
      if(btn) btn.disabled = false;
    }
  };

  window.openCbiPanelApa = function(){
    if(!window.BivecApaCitation || !ST.panelData) return;
    var kpi = ST.panelData.kpi || {}, ca = ST.panelData.consent_audit || {};
    window.BivecApaCitation.openDrawer("burnout", {
      totalN: kpi.total_n || 0, validN: kpi.valid_n || 0, flaggedK: kpi.flagged_n || 0,
      startTs: ca.first_response_ts, endTs: ca.last_response_ts
    });
  };

  function buildCbiConsentOpts(){
    var st = (ST.panelData && ST.panelData.study) || {};
    var kpi = (ST.panelData && ST.panelData.kpi) || {};
    return {
      study: Object.assign({ instrument_id: "cbi-19-es-1.0" }, st),
      consentAudit: (ST.panelData && ST.panelData.consent_audit) || {},
      kpi: kpi,
      battery: (ST.panelData && ST.panelData.battery) || null,
      clinic: st.institution || "",
      evaluator: st.report_evaluator || "",
      totalN: kpi.total_n || 0,
      validN: kpi.valid_n || 0
    };
  }
  window.openCbiPanelConsent = function(){
    if(!window.BivecConsent || !ST.panelData) return;
    window.BivecConsent.openAnexoModal(buildCbiConsentOpts());
  };
  window.openCbiPanelCert = function(){
    if(!window.BivecConsent || !window.BivecConsent.openVerificationAnnexModal || !ST.panelData) return;
    window.BivecConsent.openVerificationAnnexModal(buildCbiConsentOpts());
  };

  window.openCbiPanelProtocol = async function(protoId){
    if(!ST.panelCode || !protoId) return;
    _cbiCurProtoId = Number(protoId);
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode) + "/protocols/" + encodeURIComponent(protoId), { headers: getCbiAuthHeaders(), cache: "no-store" });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok || !d.protocol) return;
      var p = d.protocol;
      var sj = {};
      if(p.scores_json){ try { sj = typeof p.scores_json === "string" ? JSON.parse(p.scores_json) : p.scores_json; } catch(e){ console.warn("[BIVEC CBI] Malformed scores_json in protocol:", protoId, e); } }
      var s19 = String(p.responses_120 || "");
      ST.answers = {};
      ITEMS_BASE.forEach(function(it, i){ var ch = s19[i]; if(ch >= "0" && ch <= "4") ST.answers[it.id] = parseInt(ch, 10); });
      ST.includeClient = sj.include_client !== false;
      ST.targetNoun = sj.target_noun || "clientes o usuarios";
      ST.register = sj.register_es || "tu";
      ST.jdrAnswers = normalizeJdrMap(sj.jdr_answers);
      ST.includeJdr = Object.keys(ST.jdrAnswers).length > 0;
      ST.sgicObj = sj.sgic_hash ? { sgic_hash: sj.sgic_hash, sgic_loo: sj.sgic_loo || [] } : null;
      ST.orgContext = { area: sj.org_area || "", sede: sj.org_sede || "", tenure: sj.org_tenure || "" };
      ST.lastRes = computeLocal();
      ST.lastRes.elapsedSec = Number(p.duration_sec || ST.lastRes.elapsedSec || 0);
      ST.viewingFromPanel = true;
      var stStudy = (ST.panelData && ST.panelData.study) || {};
      var isInd = /^IND-/i.test(stStudy.code || ST.panelCode);
      var hasSess = Boolean(getSessTok());
      var ic = cbiIcons();
      var pidRaw = (p.participant_code || "").trim();
      var dispPid = (window.BivecLocalRoster && pidRaw) ? window.BivecLocalRoster.formatDisplay(pidRaw) : (pidRaw || ("ID-" + p.id));
      document.getElementById("repCenter").value = stStudy.institution || "BIVEC Open Lab";
      document.getElementById("repEval").value = dispPid;

      var pbw = document.getElementById("panelBackWrap");
      if(pbw){
        var leftNav = (isInd && hasSess)
          ? '<a class="panel-back-link" href="../app/" rel="nofollow">← Mis evaluaciones</a>'
          : '<button type="button" class="panel-back-link" style="background:none;border:0;cursor:pointer;" onclick="backToCbiPanel()">← Volver al panel ' + (isInd ? '' : 'del grupo') + '</button>';
        pbw.innerHTML = '<div class="panel-top-bar" style="margin-bottom:0;">' + leftNav
          + '<div class="panel-top-icons">'
          + '<button type="button" class="icon-sq-btn" onclick="manualRefreshCbiPanel(this)" title="Actualizar respuestas" aria-label="Actualizar respuestas">' + ic.refresh + '</button>'
          + '<button type="button" class="icon-sq-btn" onclick="openCbiPanelSettings()" title="Ajustes de evaluación" aria-label="Ajustes de evaluación">' + ic.gear + '</button>'
          + '</div></div>';
      }

      var bSlot = document.getElementById("resBatterySlot");
      if(bSlot){
        var bat = d.battery || (ST.panelData && ST.panelData.battery) || null;
        if(bat && bat.partner_code){
          var pHref = cbiPartnerBase(bat.partner_instrument_id) + "?panel=" + encodeURIComponent(bat.partner_code) + (bat.partner_protocol_id ? ("&proto=" + encodeURIComponent(bat.partner_protocol_id)) : "");
          bSlot.innerHTML = '<div class="bat-stage-bar no-print"><span class="bat-stage-btn active">' + (bat.role === "stage2" ? "2" : "1") + '. Burnout CBI-19 · ' + _escH(dispPid) + '</span><a class="bat-stage-btn" href="' + _escH(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + _escH(cbiPartnerLbl(bat.partner_instrument_id)) + (bat.partner_protocol_id ? ' · Ver informe →' : ' · Pendiente ›') + '</a></div>';
        } else if(isInd){
          bSlot.innerHTML = '<div class="no-print" style="margin-bottom:0.85rem;padding:0.65rem 0.9rem;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;">'
            + '<span style="font-size:0.78rem;color:var(--muted);">¿Quieres complementar esta ficha con <strong>otro test</strong> (Big Five, PHQ/GAD o Vocacional)?</span>'
            + '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">'
            + '<button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;font-size:0.75rem;" onclick="openCbiPanelConsent()">Consentimiento informado</button>'
            + '<button type="button" class="btn btn-soft btn-sm" style="min-height:32px;font-size:0.75rem;" onclick="openCbiAttachPartnerModal(true)">+ Agregar otro test (Gratis)</button>'
            + '</div></div>';
        } else { bSlot.innerHTML = ""; }
      }
      renderCbiResultCards(ST.lastRes, p.country_iso || stStudy.jurisdiction || "INT", {
        subline: "Protocolo " + dispPid + " · Estudio " + ST.panelCode + " · " + ST.lastRes.elapsedSec + " s",
        fromPanel: true
      });
      showScreen("scrResult");
      drawChart(ST.lastRes);
    } catch(e){ showToast("No se pudo abrir el protocolo.", true); }
  };

  window.openPanelInB2bSuite = async function(){
    if(!ST.panelCode || !window.BivecCbiV2) return;
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode) + "/export", { headers: getCbiAuthHeaders(), cache: "no-store" });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok || !Array.isArray(d.rows)){ showToast(d.error || "No se pudo exportar la base del estudio.", true); return; }
      var mapped = d.rows.map(function(row){
        var sj = {};
        if(row.scores_json){ try { sj = typeof row.scores_json === "string" ? JSON.parse(row.scores_json) : row.scores_json; } catch(e){} }
        var obj = {
          id: row.participant_code || ("ID-" + row.id),
          oleada: sj.wave || "T1",
          area: sj.org_area || "General",
          sede: sj.org_sede || "",
          antiguedad: sj.org_tenure || "",
          sgic_hash: sj.sgic_hash || "",
          sgic_loo: Array.isArray(sj.sgic_loo) ? sj.sgic_loo.join("|") : String(sj.sgic_loo || "")
        };
        var s19 = String(row.responses_120 || "");
        ITEMS_BASE.forEach(function(it, i){ var ch = s19[i]; if(ch >= "0" && ch <= "4") obj[it.id] = parseInt(ch, 10); });
        var jMap = normalizeJdrMap(sj.jdr_answers);
        Object.keys(jMap).forEach(function(k){ obj[k] = jMap[k]; });
        var scored = window.BivecCbiV2.scoreRowObj(obj);
        if(row.normative_tier === "quarantine") scored.valid = false;
        return scored;
      });
      var stStudy = d.study || {};
      if(document.getElementById("b2bOrgName")) document.getElementById("b2bOrgName").value = stStudy.institution || stStudy.title || ST.panelCode;
      if(document.getElementById("b2bWaveTitle")) document.getElementById("b2bWaveTitle").value = "Estudio " + ST.panelCode;
      ST.b2bSource = "panel";
      showScreen("scrTeamB2B");
      renderB2bDashboard(window.BivecCbiV2.analyzeTeamCohort(mapped, 10));
      var sm = document.getElementById("b2bStatusMsg");
      if(sm) sm.textContent = "Datos en vivo del estudio " + ST.panelCode + " cargados (" + mapped.length + " protocolos · supresión k ≥ 10 activa).";
    } catch(e){}
  };

  window.exportCbiPanelExcel = async function(){
    if(!ST.panelCode) return;
    try {
      var r = await fetch(API_BASE + "/api/studies/" + encodeURIComponent(ST.panelCode) + "/export", { headers: getCbiAuthHeaders(), cache: "no-store" });
      var d = await r.json().catch(function(){ return {}; });
      if(!r.ok || !d.ok || !Array.isArray(d.rows)){ showToast(d.error || "No se pudo exportar la base del estudio.", true); return; }
      if(typeof window.ExcelJS === "undefined") await loadCdn("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js");
      var wb = new window.ExcelJS.Workbook();
      wb.creator = "BIVEC Open Lab";
      var ws = wb.addWorksheet("Base_CBI19");
      ws.views = [{ state: "frozen", ySplit: 2 }];
      var hdrs = ["ID","Codigo","Nombre_Local","Area","Modalidad","Oleada","Pais","Edad","Sexo","Escolaridad","PB","WB","CB","Alerta_PB75","Calidad","Duracion_s","SGIC_Hash"].concat(ITEMS_BASE.map(function(it){ return it.id; }));
      var tR = ws.addRow(["BIVEC Open Lab · Exportación grupal Burnout CBI-19 · Estudio " + ST.panelCode + " (0 PII)"]);
      ws.mergeCells(1, 1, 1, hdrs.length);
      tR.height = 25;
      tR.getCell(1).font = { name:"Calibri", size:12, bold:true, color:{argb:"FFFFFFFF"} };
      tR.getCell(1).fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF142B47"} };
      var hR = ws.addRow(hdrs);
      hR.height = 21;
      hR.eachCell(function(c){ c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF0F766E"} }; });
      d.rows.forEach(function(row, idx){
        var sj = {};
        if(row.scores_json){ try { sj = typeof row.scores_json === "string" ? JSON.parse(row.scores_json) : row.scores_json; } catch(e){} }
        var pCode = (row.participant_code || "").trim();
        var locNm = (window.BivecLocalRoster && pCode) ? window.BivecLocalRoster.getName(pCode) : "";
        var pbV = extractCbiScore(sj, row, "PB", "pb", "t_n");
        var wbV = extractCbiScore(sj, row, "WB", "wb", "t_e");
        var cbV = extractCbiScore(sj, row, "CB", "cb", "t_o");
        var pb = pbV != null ? pbV : "", wbN = wbV != null ? wbV : "", cbN = cbV != null ? cbV : "";
        var s19 = String(row.responses_120 || "");
        var itVals = ITEMS_BASE.map(function(_, i){ var ch = s19[i]; return (ch >= "0" && ch <= "4") ? parseInt(ch, 10) : ""; });
        var vals = [row.id, safeExcelCell(pCode), safeExcelCell(locNm), safeExcelCell(sj.org_area || ""), safeExcelCell(sj.org_sede || ""), safeExcelCell(sj.wave || ""), safeExcelCell(row.country_iso || ""), row.age_yr || "", safeExcelCell(row.sex_code || ""), safeExcelCell(row.edu_isced || ""), pb, wbN, cbN, (pb !== "" && Number(pb) >= 75) ? 1 : 0, safeExcelCell(row.normative_tier || ""), row.duration_sec || 0, safeExcelCell(sj.sgic_hash || "")].concat(itVals);
        var dr = ws.addRow(vals);
        if(idx % 2 === 1) dr.eachCell(function(c){ c.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FFF4F7FA"} }; });
      });
      var wsNota = wb.addWorksheet("Nota_APA7");
      wsNota.addRow(["Referencia metodológica y cita APA 7 (BIVEC Open Lab)"]).getCell(1).font = { bold: true, size: 12 };
      wsNota.addRow(["Estudio", safeExcelCell(ST.panelCode)]);
      wsNota.addRow(["Instrumento", "Copenhagen Burnout Inventory (CBI-19 en español; Kristensen et al., 2005; Molinero Ruiz et al., 2013) · Manual BIVEC-MT-04 v2.0"]);
      wsNota.addRow(["Registros exportados", d.rows.length]);
      wsNota.addRow(["Privacidad", "Arquitectura 0 PII. Los nombres locales (si los cargaste) se combinan únicamente en tu navegador."]);
      wsNota.addRow(["Cita APA 7", "Imbaquingo Castro, J. A. (2026). Copenhagen Burnout Inventory en Español (CBI-19): Manual Técnico, Baremos Referenciales y Suite Ejecutiva B2B (Manual Técnico BIVEC-MT-04, v2.0). BIVEC Open Lab. https://somosbivec.com/test-burnout-cbi/recursos"]);
      wsNota.getColumn(1).width = 24; wsNota.getColumn(2).width = 88;
      ws.columns.forEach(function(col, ci){ col.width = ci < 17 ? 14 : 7; });
      var buf = await wb.xlsx.writeBuffer();
      var blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      var fname = "BIVEC_Burnout_CBI19_" + ST.panelCode + ".xlsx";
      if(window.BivecDownload && window.BivecDownload.smartDownload) await window.BivecDownload.smartDownload(blob, fname);
      else {
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }
      showToast("Excel (.xlsx) descargado");
    } catch(e){ showToast("No se pudo generar el Excel.", true); }
  };
})();

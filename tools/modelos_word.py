"""Genera los tres modelos de informe en Word que se descargan del sitio, con el mismo motor que usan los tests
(shared/bivec-informe.js). Uso: servir el sitio en local y correr  python3 tools/modelos_word.py http://localhost:8788/
Así el modelo de ejemplo y el informe real no se separan nunca."""
import sys, base64, pathlib
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8788/"
R = pathlib.Path(__file__).resolve().parent.parent
JS = r"""async (k) => {
  const T = (p, x, l) => ({ t: "texto", pide: p, x: x || "", lista: l ? 1 : 0 }), F = (x, n) => ({ t: "fijo", x, n }), N = x => ({ t: "nota", x }), B = (cab, an, filas) => ({ t: "tabla", cab, an, filas, neg: [0] });
  const CONF = F("Documento confidencial. Se entrega a la persona evaluada o a quien ella autorice, y no debe usarse para un fin distinto del que motivó la evaluación.");
  const id = extra => [["Persona evaluada", ""], ["Documento o código", ""], ["Edad", ""], ["Sexo", ""]].concat(extra, [["Solicitado por", ""], ["Fecha de evaluación", ""]]);
  const M = {
    voc: { corto: "Modelo de informe vocacional", titulo: "Informe de orientación vocacional", sub: "Modelo para completar", pie: "Modelo de BIVEC Open Lab · somosbivec.com/orientacion-vocacional · CC BY 4.0", ficha: id([["Curso o nivel", ""], ["Representante", ""]]), secciones: [
      { h: "Motivo de la orientación", b: [T("momento en que está la persona y qué decisión tiene que tomar")] },
      { h: "Instrumentos y procedimiento", b: [F("Test de intereses de Holland (O*NET Mini Interest Profiler, 30 actividades). Mide lo que a la persona le gusta hacer; no mide capacidad ni rendimiento."), T("otros instrumentos: Big Five, entrevista, notas, conversación con la familia")] },
      { h: "Resultados: áreas de interés", b: [T("código de Holland y qué significa para esta persona"), B(["Área", "Puntaje (0 a 20)", "Nivel", "Qué le interesa"], [22, 16, 14, 48], [["Realista (R)", "", "", "Práctico, técnico, manual, trabajo con objetos"], ["Investigativo (I)", "", "", "Analítico, científico, resolución de problemas"], ["Artístico (A)", "", "", "Creativo, expresivo, diseño e innovación"], ["Social (S)", "", "", "Servicio, enseñanza, salud y acompañamiento"], ["Empresarial (E)", "", "", "Liderazgo, negociación, ventas y dirección"], ["Convencional (C)", "", "", "Organizado, metódico, datos y procesos"]]), N("Niveles: 0 a 5 bajo, 6 a 10 moderado, 11 a 14 alto, 15 a 20 muy alto.")] },
      { h: "Personalidad e intereses", b: [T("si se aplicó Big Five: organización, manejo de la presión y relación con las carreras que considera")] },
      { h: "Carreras para explorar", b: [B(["Carrera o familia", "Afinidad", "Salario de referencia", "Empleo y oferta local"], [32, 14, 26, 28], [["1.", "", "", ""], ["2.", "", "", ""], ["3.", "", "", ""]]), N("Usar la fuente oficial de cada país para salarios y empleo.")] },
      { h: "Análisis de la entrevista", b: [T("intereses, expectativas de la familia, situación económica, becas")] },
      { h: "Conclusiones", b: [T("qué se concluye y qué opciones quedan en pie")] },
      { h: "Plan de acción a 30 días", b: [T("acuerdos", "Revisar el plan de estudios de las tres opciones.\nComparar la ruta universitaria con la técnica.\nConversar con una persona que trabaje en el área elegida.", 1)] },
      { h: "Alcance y confidencialidad", b: [CONF, N("Incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License (ítems en español CC BY-ND 4.0). O*NET® es marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado, respaldado ni probado estas extensiones.")] } ] },
    phq: { corto: "Modelo de informe clínico", titulo: "Informe psicológico clínico", sub: "Modelo para completar. PHQ-9 y GAD-7 en adultos", pie: "Modelo de BIVEC Open Lab · somosbivec.com/phq-gad · CC BY 4.0", ficha: id([["Ocupación", ""], ["Modalidad", ""]]), secciones: [
      { h: "Motivo de consulta", b: [T("motivo, inicio de los síntomas y quién deriva")] },
      { h: "Antecedentes relevantes", b: [T("salud, tratamientos previos, medicación, historia familiar")] },
      { h: "Instrumentos y procedimiento", b: [F("Entrevista clínica, PHQ-9 (Kroenke, Spitzer y Williams, 2001) y GAD-7 (Spitzer et al., 2006). Preguntan por los síntomas de las últimas dos semanas."), T("otras técnicas usadas y validez de las respuestas")] },
      { h: "Observación de la persona", b: [T("presentación, orientación, afecto y colaboración")] },
      { h: "Resultados", b: [B(["Escala", "Primera medición", "Nivel", "Segunda medición", "Cambio fiable desde"], [28, 17, 19, 18, 18], [["PHQ-9, depresión (0 a 27)", "", "", "", "7 puntos"], ["GAD-7, ansiedad (0 a 21)", "", "", "", "6 puntos"], ["PHQ-ADS, combinado (0 a 48)", "", "", "", "10 puntos"], ["Ítem 9 (hacerse daño)", "", "", "", "Valorar siempre"]]), N("PHQ-9: 0 a 4 mínimo, 5 a 9 leve, 10 a 14 moderado, 15 a 19 moderadamente severo, 20 a 27 severo. GAD-7: 0 a 4 mínimo, 5 a 9 leve, 10 a 14 moderado, 15 a 21 severo. Punto de corte orientativo: 10. Si el ítem 9 es distinto de cero, valorar el riesgo en la misma atención, sea cual sea el total."), T("impacto en el trabajo, la casa y las relaciones")] },
      { h: "Análisis e impresión clínica", b: [T("integración de los puntajes con la entrevista y la historia. Si corresponde, impresión diagnóstica (CIE-11 o DSM-5-TR)")] },
      { h: "Conclusiones", b: [T("respuesta al motivo de consulta")] },
      { h: "Plan y seguimiento", b: [T("intervención, objetivos, derivaciones y fecha de control", "Definir el tipo de intervención y sus objetivos.\nRepetir PHQ-9 y GAD-7 para comparar.\nDerivar a psiquiatría o medicina si corresponde.\nSi hay riesgo, escribir el plan de seguridad y la red de apoyo.", 1)] },
      { h: "Alcance y confidencialidad", b: [F("PHQ-9 y GAD-7 son escalas de tamizaje. Por sí solas no bastan para diagnosticar: se interpretan junto con la entrevista y la historia."), CONF] } ] },
    bf: { corto: "Modelo de informe de selección", titulo: "Informe psicológico de selección de personal", sub: "Modelo para completar. Test Big Five (BF-ES) y entrevista por competencias", pie: "Modelo de BIVEC Open Lab · somosbivec.com/big-five/seleccion-personal · CC BY 4.0", ficha: id([["Puesto", ""], ["Empresa o área", ""]]), secciones: [
      { h: "Motivo de la evaluación", b: [T("proceso, puesto y qué decisión debe apoyar este informe")] },
      { h: "Instrumentos y procedimiento", b: [F("Test de Personalidad Big Five en español (BF-ES, 120 preguntas, IPIP-NEO-120). Puntajes T con media 50 y desviación 10, según la referencia general hispanohablante de BIVEC (N = 2.518)."), T("entrevista, prueba técnica, referencias y validez del protocolo")] },
      { h: "Resultados frente al puesto", b: [B(["Factor", "T", "Nivel", "Qué pide el puesto", "Facetas para conversar"], [23, 8, 13, 26, 30], [["Responsabilidad (C)", "", "", "", "Autoeficacia, orden, sentido del deber, logro"], ["Extraversión (E)", "", "", "", "Asertividad, nivel de actividad, cordialidad"], ["Amabilidad (A)", "", "", "", "Cooperación, confianza, moralidad"], ["Neuroticismo (N)", "", "", "", "Ansiedad, enojo, vulnerabilidad"], ["Apertura (O)", "", "", "", "Intelecto, aventura, imaginación"]]), N("T 45 a 55 es el rango promedio. Un nivel alto o bajo no es bueno ni malo por sí mismo: depende del puesto.")] },
      { h: "Entrevista por competencias", b: [B(["Tema", "Pregunta", "Evidencia recogida"], [22, 46, 32], [["Metas", "Cuéntame de una meta exigente con pocos recursos. ¿Qué hiciste paso a paso y qué lograste?", ""], ["Trato y negociación", "Describe una vez en que tuviste que defender una postura ante un cliente o un jefe.", ""], ["Manejo de la presión", "Recuerda un momento de mucha carga o un error urgente. ¿Cómo lo resolviste?", ""]]), N("Pide una situación real, qué hizo la persona y qué resultado obtuvo (método STAR).")] },
      { h: "Fortalezas y puntos por confirmar", b: [T("fortalezas para el puesto"), T("puntos que conviene confirmar en referencias o periodo de prueba")] },
      { h: "Conclusión para el proceso", b: [T("recomendable, recomendable con observaciones o no recomendable para este puesto, y por qué")] },
      { h: "Recomendaciones de incorporación", b: [T("primeros 90 días", "Acordar objetivos claros desde la primera semana.\nDar retroalimentación cada quince días.", 1)] },
      { h: "Alcance y confidencialidad", b: [F("La personalidad describe tendencias, no capacidad técnica ni valor personal. Este resultado no debe ser el único criterio para aceptar o descartar a alguien."), CONF] } ] }
  }[k];
  localStorage.removeItem("bivec:informe_prof"); localStorage.removeItem("bivec:report_defaults");
  const b = await BivecInforme.bytesWord({ evaluador: "", centro: "", cabeza: M.corto, archivo: k, emision: "____ / ____ / ________", ...M }, { pro: false });
  let s = ""; for (const c of b) s += String.fromCharCode(c); return btoa(s);
}"""
OUT = {"voc": "test-orientacion-vocacional/archivos/Modelo_Informe_Orientacion_Vocacional_Editable_BIVEC.docx", "phq": "test-phq-gad-es/archivos/Modelo_Informe_Psicologico_Clinico_Adultos_PHQ9_GAD7_BIVEC.docx", "bf": "test-big-five-es/archivos/Modelo_Informe_Seleccion_Personal_BigFive_BIVEC.docx"}
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto(U + "test-big-five-es/"); g.wait_for_function("window.BivecInforme")
    for k, f in OUT.items():
        (R / f).write_bytes(base64.b64decode(g.evaluate(JS, k))); print(f)

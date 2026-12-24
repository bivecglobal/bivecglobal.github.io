/* ==========================================================================
 * BIVEC Open Lab · Motor Determinista Oficial NOM-035-STPS-2018 (México)
 * Fuente oficial: Diario Oficial de la Federación (DOF, 23 de octubre de 2018)
 * Incluye: Guía de Referencia I (ATS, 20 ítems), Guía II (16-50 trab., 46 ítems),
 * Guía III (>50 trab., 72 ítems) y Ecuación 1 muestral (numeral 7.2).
 * 100 % determinista, 0 dependencias, paridad exacta con tablas DOF.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BivecNOM035 = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LIKERT = [
    { key: "siempre", label: "Siempre" },
    { key: "casi_siempre", label: "Casi siempre" },
    { key: "algunas_veces", label: "Algunas veces" },
    { key: "casi_nunca", label: "Casi nunca" },
    { key: "nunca", label: "Nunca" }
  ];

  // Official DOF 5-level bands [a, b) and action criteria (Tablas 4 y 7)
  var LEVELS = {
    nulo: {
      code: "nulo", label: "Nulo o despreciable", color: "#0284C7", bg: "#E0F2FE", textColor: "#075985",
      action: "El riesgo resulta despreciable por lo que no se requiere medidas adicionales."
    },
    bajo: {
      code: "bajo", label: "Bajo", color: "#15803D", bg: "#DCFCE7", textColor: "#166534",
      action: "Es necesario una mayor difusión de la política de prevención de riesgos psicosociales y programas para: la prevención de los factores de riesgo psicosocial, la promoción de un entorno organizacional favorable y la prevención de la violencia laboral."
    },
    medio: {
      code: "medio", label: "Medio", color: "#CA8A04", bg: "#FEF9C3", textColor: "#854D0E",
      action: "Se requiere revisar la política de prevención de riesgos psicosociales y programas para la prevención de los factores de riesgo psicosocial, la promoción de un entorno organizacional favorable y la prevención de la violencia laboral, así como reforzar su aplicación y difusión, mediante un Programa de intervención."
    },
    alto: {
      code: "alto", label: "Alto", color: "#EA580C", bg: "#FFEDD5", textColor: "#9A3412",
      action: "Se requiere realizar un análisis de cada categoría y dominio, de manera que se puedan determinar las acciones de intervención apropiadas a través de un Programa de intervención, que podrá incluir una evaluación específica y deberá incluir una campaña de sensibilización, revisar la política de prevención de riesgos psicosociales y programas para la prevención de los factores de riesgo psicosocial, la promoción de un entorno organizacional favorable y la prevención de la violencia laboral, así como reforzar su aplicación y difusión."
    },
    muy_alto: {
      code: "muy_alto", label: "Muy alto", color: "#DC2626", bg: "#FEE2E2", textColor: "#991B1B",
      action: "Se requiere realizar el análisis de cada categoría y dominio para establecer las acciones de intervención apropiadas, mediante un Programa de intervención que deberá incluir evaluaciones específicas, y contemplar campañas de sensibilización, revisar la política de prevención de riesgos psicosociales y programas para la prevención de los factores de riesgo psicosocial, la promoción de un entorno organizacional favorable y la prevención de la violencia laboral, así como reforzar su aplicación y difusión."
    }
  };

  var LEVEL_ORDER = ["nulo", "bajo", "medio", "alto", "muy_alto"];

  function classifyBand(score, cuts) {
    // cuts = [bajoMin, medioMin, altoMin, muyAltoMin] using official [a, b) intervals
    if (score < cuts[0]) return LEVELS.nulo;
    if (score < cuts[1]) return LEVELS.bajo;
    if (score < cuts[2]) return LEVELS.medio;
    if (score < cuts[3]) return LEVELS.alto;
    return LEVELS.muy_alto;
  }

  // Official Equation 1 (NOM-035-STPS-2018, numeral 7.2)
  function calcSampleSize(N) {
    var pop = Math.floor(Number(N) || 0);
    if (pop <= 0) return { N: 0, n: 0, guide: "g1", mustApplyAll: true, note: "Ingrese un número válido de trabajadores." };
    if (pop <= 15) {
      return {
        N: pop, n: pop, guide: "g1", mustApplyAll: true,
        note: "Centros de 1 a 15 trabajadores: solo es obligatoria la Política de Prevención y la Guía de Referencia I (ATS). No es obligatorio aplicar Guía II ni III."
      };
    }
    if (pop <= 50) {
      return {
        N: pop, n: pop, guide: "g2", mustApplyAll: true,
        note: "Centros de 16 a 50 trabajadores: se debe aplicar la Guía de Referencia II a la totalidad de los trabajadores (100 %)."
      };
    }
    var exact = (0.9604 * pop) / ((pop - 1) * 0.0025 + 0.9604);
    var n = Math.ceil(exact);
    return {
      N: pop, n: n, exact: Number(exact.toFixed(4)), guide: "g3", mustApplyAll: false,
      note: "Centros de más de 50 trabajadores: aplique la Guía de Referencia III a una muestra mínima representativa de " + n + " trabajadores (Ecuación 1, numeral 7.2, 95 % confianza, 5 % error) o al 100 % del personal."
    };
  }

  var GUIA1_SECTIONS = [
  {
    "id": "I",
    "title": "I.- Acontecimiento traumático severo",
    "prompt": "¿Ha presenciado o sufrido alguna vez, durante o con motivo del trabajo un acontecimiento como los siguientes:",
    "items": [
      {
        "id": "s1_1",
        "n": 1,
        "text": "Accidente que tenga como consecuencia la muerte, la pérdida de un miembro o una lesión grave?"
      },
      {
        "id": "s1_2",
        "n": 2,
        "text": "Asaltos?"
      },
      {
        "id": "s1_3",
        "n": 3,
        "text": "Actos violentos que derivaron en lesiones graves?"
      },
      {
        "id": "s1_4",
        "n": 4,
        "text": "Secuestro?"
      },
      {
        "id": "s1_5",
        "n": 5,
        "text": "Amenazas?, o"
      },
      {
        "id": "s1_6",
        "n": 6,
        "text": "Cualquier otro que ponga en riesgo su vida o salud, y/o la de otras personas?"
      }
    ]
  },
  {
    "id": "II",
    "title": "II.- Recuerdos persistentes sobre el acontecimiento (durante el último mes):",
    "prompt": "",
    "items": [
      {
        "id": "s2_1",
        "n": 1,
        "text": "¿Ha tenido recuerdos recurrentes sobre el acontecimiento que le provocan malestares?"
      },
      {
        "id": "s2_2",
        "n": 2,
        "text": "¿Ha tenido sueños de carácter recurrente sobre el acontecimiento, que le producen malestar?"
      }
    ]
  },
  {
    "id": "III",
    "title": "III.- Esfuerzo por evitar circunstancias parecidas o asociadas al acontecimiento (durante el último mes):",
    "prompt": "",
    "items": [
      {
        "id": "s3_1",
        "n": 1,
        "text": "¿Se ha esforzado por evitar todo tipo de sentimientos, conversaciones o situaciones que le puedan recordar el acontecimiento?"
      },
      {
        "id": "s3_2",
        "n": 2,
        "text": "¿Se ha esforzado por evitar todo tipo de actividades, lugares o personas que motivan recuerdos del acontecimiento?"
      },
      {
        "id": "s3_3",
        "n": 3,
        "text": "¿Ha tenido dificultad para recordar alguna parte importante del evento?"
      },
      {
        "id": "s3_4",
        "n": 4,
        "text": "¿Ha disminuido su interés en sus actividades cotidianas?"
      },
      {
        "id": "s3_5",
        "n": 5,
        "text": "¿Se ha sentido usted alejado o distante de los demás?"
      },
      {
        "id": "s3_6",
        "n": 6,
        "text": "¿Ha notado que tiene dificultad para expresar sus sentimientos?"
      },
      {
        "id": "s3_7",
        "n": 7,
        "text": "¿Ha tenido la impresión de que su vida se va a acortar, que va a morir antes que otras personas o que tiene un futuro limitado?"
      }
    ]
  },
  {
    "id": "IV",
    "title": "IV Afectación (durante el último mes):",
    "prompt": "",
    "items": [
      {
        "id": "s4_1",
        "n": 1,
        "text": "¿Ha tenido usted dificultades para dormir?"
      },
      {
        "id": "s4_2",
        "n": 2,
        "text": "¿Ha estado particularmente irritable o le han dado arranques de coraje?"
      },
      {
        "id": "s4_3",
        "n": 3,
        "text": "¿Ha tenido dificultad para concentrarse?"
      },
      {
        "id": "s4_4",
        "n": 4,
        "text": "¿Ha estado nervioso o constantemente en alerta?"
      },
      {
        "id": "s4_5",
        "n": 5,
        "text": "¿Se ha sobresaltado fácilmente por cualquier cosa?"
      }
    ]
  }
];
  var GUIA2_FILTERS = [
  {
    "id": "clientes",
    "beforeItem": 41,
    "appliesToItems": [
      41,
      42,
      43
    ],
    "sectionIntro": "Las preguntas siguientes están relacionadas con la atención a clientes y usuarios.",
    "question": "En mi trabajo debo brindar servicio a clientes o usuarios:",
    "options": [
      "Sí",
      "No"
    ],
    "instruction": "Si su respuesta fue \"SÍ\", responda las preguntas siguientes. Si su respuesta fue \"NO\" pase a las preguntas de la sección siguiente."
  },
  {
    "id": "jefe",
    "beforeItem": 44,
    "appliesToItems": [
      44,
      45,
      46
    ],
    "question": "Soy jefe de otros trabajadores:",
    "options": [
      "Sí",
      "No"
    ],
    "instruction": "Si su respuesta fue \"SÍ\", responda las preguntas siguientes. Si su respuesta fue \"NO\", ha concluido el cuestionario.",
    "sectionIntro": "Las siguientes preguntas están relacionadas con las actitudes de los trabajadores que supervisa."
  }
];
  var GUIA2_ITEMS = [
  {
    "n": 1,
    "text": "Mi trabajo me exige hacer mucho esfuerzo físico"
  },
  {
    "n": 2,
    "text": "Me preocupa sufrir un accidente en mi trabajo"
  },
  {
    "n": 3,
    "text": "Considero que las actividades que realizo son peligrosas"
  },
  {
    "n": 4,
    "text": "Por la cantidad de trabajo que tengo debo quedarme tiempo adicional a mi turno"
  },
  {
    "n": 5,
    "text": "Por la cantidad de trabajo que tengo debo trabajar sin parar"
  },
  {
    "n": 6,
    "text": "Considero que es necesario mantener un ritmo de trabajo acelerado"
  },
  {
    "n": 7,
    "text": "Mi trabajo exige que esté muy concentrado"
  },
  {
    "n": 8,
    "text": "Mi trabajo requiere que memorice mucha información"
  },
  {
    "n": 9,
    "text": "Mi trabajo exige que atienda varios asuntos al mismo tiempo"
  },
  {
    "n": 10,
    "text": "En mi trabajo soy responsable de cosas de mucho valor"
  },
  {
    "n": 11,
    "text": "Respondo ante mi jefe por los resultados de toda mi área de trabajo"
  },
  {
    "n": 12,
    "text": "En mi trabajo me dan órdenes contradictorias"
  },
  {
    "n": 13,
    "text": "Considero que en mi trabajo me piden hacer cosas innecesarias"
  },
  {
    "n": 14,
    "text": "Trabajo horas extras más de tres veces a la semana"
  },
  {
    "n": 15,
    "text": "Mi trabajo me exige laborar en días de descanso, festivos o fines de semana"
  },
  {
    "n": 16,
    "text": "Considero que el tiempo en el trabajo es mucho y perjudica mis actividades familiares o personales"
  },
  {
    "n": 17,
    "text": "Pienso en las actividades familiares o personales cuando estoy en mi trabajo"
  },
  {
    "n": 18,
    "text": "Mi trabajo permite que desarrolle nuevas habilidades"
  },
  {
    "n": 19,
    "text": "En mi trabajo puedo aspirar a un mejor puesto"
  },
  {
    "n": 20,
    "text": "Durante mi jornada de trabajo puedo tomar pausas cuando las necesito"
  },
  {
    "n": 21,
    "text": "Puedo decidir la velocidad a la que realizo mis actividades en mi trabajo"
  },
  {
    "n": 22,
    "text": "Puedo cambiar el orden de las actividades que realizo en mi trabajo"
  },
  {
    "n": 23,
    "text": "Me informan con claridad cuáles son mis funciones"
  },
  {
    "n": 24,
    "text": "Me explican claramente los resultados que debo obtener en mi trabajo"
  },
  {
    "n": 25,
    "text": "Me informan con quién puedo resolver problemas o asuntos de trabajo"
  },
  {
    "n": 26,
    "text": "Me permiten asistir a capacitaciones relacionadas con mi trabajo"
  },
  {
    "n": 27,
    "text": "Recibo capacitación útil para hacer mi trabajo"
  },
  {
    "n": 28,
    "text": "Mi jefe tiene en cuenta mis puntos de vista y opiniones"
  },
  {
    "n": 29,
    "text": "Mi jefe ayuda a solucionar los problemas que se presentan en el trabajo"
  },
  {
    "n": 30,
    "text": "Puedo confiar en mis compañeros de trabajo"
  },
  {
    "n": 31,
    "text": "Cuando tenemos que realizar trabajo de equipo los compañeros colaboran"
  },
  {
    "n": 32,
    "text": "Mis compañeros de trabajo me ayudan cuando tengo dificultades"
  },
  {
    "n": 33,
    "text": "En mi trabajo puedo expresarme libremente sin interrupciones"
  },
  {
    "n": 34,
    "text": "Recibo críticas constantes a mi persona y/o trabajo"
  },
  {
    "n": 35,
    "text": "Recibo burlas, calumnias, difamaciones, humillaciones o ridiculizaciones"
  },
  {
    "n": 36,
    "text": "Se ignora mi presencia o se me excluye de las reuniones de trabajo y en la toma de decisiones"
  },
  {
    "n": 37,
    "text": "Se manipulan las situaciones de trabajo para hacerme parecer un mal trabajador"
  },
  {
    "n": 38,
    "text": "Se ignoran mis éxitos laborales y se atribuyen a otros trabajadores"
  },
  {
    "n": 39,
    "text": "Me bloquean o impiden las oportunidades que tengo para obtener ascenso o mejora en mi trabajo"
  },
  {
    "n": 40,
    "text": "He presenciado actos de violencia en mi centro de trabajo"
  },
  {
    "n": 41,
    "text": "Atiendo clientes o usuarios muy enojados"
  },
  {
    "n": 42,
    "text": "Mi trabajo me exige atender personas muy necesitadas de ayuda o enfermas"
  },
  {
    "n": 43,
    "text": "Para hacer mi trabajo debo demostrar sentimientos distintos a los míos"
  },
  {
    "n": 44,
    "text": "Comunican tarde los asuntos de trabajo"
  },
  {
    "n": 45,
    "text": "Dificultan el logro de los resultados del trabajo"
  },
  {
    "n": 46,
    "text": "Ignoran las sugerencias para mejorar su trabajo"
  }
];
  var GUIA3_FILTERS = [
  {
    "id": "clientes",
    "beforeItem": 65,
    "appliesToItems": [
      65,
      66,
      67,
      68
    ],
    "sectionIntro": "Las preguntas siguientes están relacionadas con la atención a clientes y usuarios.",
    "question": "En mi trabajo debo brindar servicio a clientes o usuarios:",
    "options": [
      "Sí",
      "No"
    ],
    "instruction": "Si su respuesta fue \"SÍ\", responda las preguntas siguientes. Si su respuesta fue \"NO\" pase a las preguntas de la sección siguiente."
  },
  {
    "id": "jefe",
    "beforeItem": 69,
    "appliesToItems": [
      69,
      70,
      71,
      72
    ],
    "question": "Soy jefe de otros trabajadores:",
    "options": [
      "Sí",
      "No"
    ],
    "instruction": "Si su respuesta fue \"SÍ\", responda las preguntas siguientes. Si su respuesta fue \"NO\", ha concluido el cuestionario.",
    "sectionIntro": "Las preguntas siguientes están relacionadas con las actitudes de las personas que supervisa."
  }
];
  var GUIA3_ITEMS = [
  {
    "n": 1,
    "text": "El espacio donde trabajo me permite realizar mis actividades de manera segura e higiénica"
  },
  {
    "n": 2,
    "text": "Mi trabajo me exige hacer mucho esfuerzo físico"
  },
  {
    "n": 3,
    "text": "Me preocupa sufrir un accidente en mi trabajo"
  },
  {
    "n": 4,
    "text": "Considero que en mi trabajo se aplican las normas de seguridad y salud en el trabajo"
  },
  {
    "n": 5,
    "text": "Considero que las actividades que realizo son peligrosas"
  },
  {
    "n": 6,
    "text": "Por la cantidad de trabajo que tengo debo quedarme tiempo adicional a mi turno"
  },
  {
    "n": 7,
    "text": "Por la cantidad de trabajo que tengo debo trabajar sin parar"
  },
  {
    "n": 8,
    "text": "Considero que es necesario mantener un ritmo de trabajo acelerado"
  },
  {
    "n": 9,
    "text": "Mi trabajo exige que esté muy concentrado"
  },
  {
    "n": 10,
    "text": "Mi trabajo requiere que memorice mucha información"
  },
  {
    "n": 11,
    "text": "En mi trabajo tengo que tomar decisiones difíciles muy rápido"
  },
  {
    "n": 12,
    "text": "Mi trabajo exige que atienda varios asuntos al mismo tiempo"
  },
  {
    "n": 13,
    "text": "En mi trabajo soy responsable de cosas de mucho valor"
  },
  {
    "n": 14,
    "text": "Respondo ante mi jefe por los resultados de toda mi área de trabajo"
  },
  {
    "n": 15,
    "text": "En el trabajo me dan órdenes contradictorias"
  },
  {
    "n": 16,
    "text": "Considero que en mi trabajo me piden hacer cosas innecesarias"
  },
  {
    "n": 17,
    "text": "Trabajo horas extras más de tres veces a la semana"
  },
  {
    "n": 18,
    "text": "Mi trabajo me exige laborar en días de descanso, festivos o fines de semana"
  },
  {
    "n": 19,
    "text": "Considero que el tiempo en el trabajo es mucho y perjudica mis actividades familiares o personales"
  },
  {
    "n": 20,
    "text": "Debo atender asuntos de trabajo cuando estoy en casa"
  },
  {
    "n": 21,
    "text": "Pienso en las actividades familiares o personales cuando estoy en mi trabajo"
  },
  {
    "n": 22,
    "text": "Pienso que mis responsabilidades familiares afectan mi trabajo"
  },
  {
    "n": 23,
    "text": "Mi trabajo permite que desarrolle nuevas habilidades"
  },
  {
    "n": 24,
    "text": "En mi trabajo puedo aspirar a un mejor puesto"
  },
  {
    "n": 25,
    "text": "Durante mi jornada de trabajo puedo tomar pausas cuando las necesito"
  },
  {
    "n": 26,
    "text": "Puedo decidir cuánto trabajo realizo durante la jornada laboral"
  },
  {
    "n": 27,
    "text": "Puedo decidir la velocidad a la que realizo mis actividades en mi trabajo"
  },
  {
    "n": 28,
    "text": "Puedo cambiar el orden de las actividades que realizo en mi trabajo"
  },
  {
    "n": 29,
    "text": "Los cambios que se presentan en mi trabajo dificultan mi labor"
  },
  {
    "n": 30,
    "text": "Cuando se presentan cambios en mi trabajo se tienen en cuenta mis ideas o aportaciones"
  },
  {
    "n": 31,
    "text": "Me informan con claridad cuáles son mis funciones"
  },
  {
    "n": 32,
    "text": "Me explican claramente los resultados que debo obtener en mi trabajo"
  },
  {
    "n": 33,
    "text": "Me explican claramente los objetivos de mi trabajo"
  },
  {
    "n": 34,
    "text": "Me informan con quién puedo resolver problemas o asuntos de trabajo"
  },
  {
    "n": 35,
    "text": "Me permiten asistir a capacitaciones relacionadas con mi trabajo"
  },
  {
    "n": 36,
    "text": "Recibo capacitación útil para hacer mi trabajo"
  },
  {
    "n": 37,
    "text": "Mi jefe ayuda a organizar mejor el trabajo"
  },
  {
    "n": 38,
    "text": "Mi jefe tiene en cuenta mis puntos de vista y opiniones"
  },
  {
    "n": 39,
    "text": "Mi jefe me comunica a tiempo la información relacionada con el trabajo"
  },
  {
    "n": 40,
    "text": "La orientación que me da mi jefe me ayuda a realizar mejor mi trabajo"
  },
  {
    "n": 41,
    "text": "Mi jefe ayuda a solucionar los problemas que se presentan en el trabajo"
  },
  {
    "n": 42,
    "text": "Puedo confiar en mis compañeros de trabajo"
  },
  {
    "n": 43,
    "text": "Entre compañeros solucionamos los problemas de trabajo de forma respetuosa"
  },
  {
    "n": 44,
    "text": "En mi trabajo me hacen sentir parte del grupo"
  },
  {
    "n": 45,
    "text": "Cuando tenemos que realizar trabajo de equipo los compañeros colaboran"
  },
  {
    "n": 46,
    "text": "Mis compañeros de trabajo me ayudan cuando tengo dificultades"
  },
  {
    "n": 47,
    "text": "Me informan sobre lo que hago bien en mi trabajo"
  },
  {
    "n": 48,
    "text": "La forma como evalúan mi trabajo en mi centro de trabajo me ayuda a mejorar mi desempeño"
  },
  {
    "n": 49,
    "text": "En mi centro de trabajo me pagan a tiempo mi salario"
  },
  {
    "n": 50,
    "text": "El pago que recibo es el que merezco por el trabajo que realizo"
  },
  {
    "n": 51,
    "text": "Si obtengo los resultados esperados en mi trabajo me recompensan o reconocen"
  },
  {
    "n": 52,
    "text": "Las personas que hacen bien el trabajo pueden crecer laboralmente"
  },
  {
    "n": 53,
    "text": "Considero que mi trabajo es estable"
  },
  {
    "n": 54,
    "text": "En mi trabajo existe continua rotación de personal"
  },
  {
    "n": 55,
    "text": "Siento orgullo de laborar en este centro de trabajo"
  },
  {
    "n": 56,
    "text": "Me siento comprometido con mi trabajo"
  },
  {
    "n": 57,
    "text": "En mi trabajo puedo expresarme libremente sin interrupciones"
  },
  {
    "n": 58,
    "text": "Recibo críticas constantes a mi persona y/o trabajo"
  },
  {
    "n": 59,
    "text": "Recibo burlas, calumnias, difamaciones, humillaciones o ridiculizaciones"
  },
  {
    "n": 60,
    "text": "Se ignora mi presencia o se me excluye de las reuniones de trabajo y en la toma de decisiones"
  },
  {
    "n": 61,
    "text": "Se manipulan las situaciones de trabajo para hacerme parecer un mal trabajador"
  },
  {
    "n": 62,
    "text": "Se ignoran mis éxitos laborales y se atribuyen a otros trabajadores"
  },
  {
    "n": 63,
    "text": "Me bloquean o impiden las oportunidades que tengo para obtener ascenso o mejora en mi trabajo"
  },
  {
    "n": 64,
    "text": "He presenciado actos de violencia en mi centro de trabajo"
  },
  {
    "n": 65,
    "text": "Atiendo clientes o usuarios muy enojados"
  },
  {
    "n": 66,
    "text": "Mi trabajo me exige atender personas muy necesitadas de ayuda o enfermas"
  },
  {
    "n": 67,
    "text": "Para hacer mi trabajo debo demostrar sentimientos distintos a los míos"
  },
  {
    "n": 68,
    "text": "Mi trabajo me exige atender situaciones de violencia"
  },
  {
    "n": 69,
    "text": "Comunican tarde los asuntos de trabajo"
  },
  {
    "n": 70,
    "text": "Dificultan el logro de los resultados del trabajo"
  },
  {
    "n": 71,
    "text": "Cooperan poco cuando se necesita"
  },
  {
    "n": 72,
    "text": "Ignoran las sugerencias para mejorar su trabajo"
  }
];

  // Direct items (0=Siempre, 1=Casi siempre, 2=Algunas veces, 3=Casi nunca, 4=Nunca)
  var G2_DIRECT = { 18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,33:1 };
  var G3_DIRECT = {
    1:1,4:1,23:1,24:1,25:1,26:1,27:1,28:1,30:1,31:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,
    40:1,41:1,42:1,43:1,44:1,45:1,46:1,47:1,48:1,49:1,50:1,51:1,52:1,53:1,55:1,56:1,57:1
  };

  // Convert raw frequency choice (0=Siempre .. 4=Nunca) to official DOF risk points
  function itemPoints(guide, itemNum, rawChoice0to4) {
    var c = Number(rawChoice0to4);
    if (!isFinite(c) || c < 0 || c > 4) return 0;
    var isDirect = guide === "g2" ? !!G2_DIRECT[itemNum] : !!G3_DIRECT[itemNum];
    return isDirect ? c : (4 - c);
  }

  var G2_SPEC = {
    code: "g2",
    instrumentId: "nom035-g2-mx-1.0",
    title: "Guía de Referencia II (16 a 50 trabajadores)",
    totalItems: 46,
    finalCuts: [20, 45, 70, 90],
    categories: [
      { id: "ambiente", name: "Ambiente de trabajo", items: [1,2,3], cuts: [3,5,7,9] },
      { id: "factores", name: "Factores propios de la actividad", items: [4,5,6,7,8,9,10,11,12,13,18,19,20,21,22,26,27,41,42,43], cuts: [10,20,30,40] },
      { id: "tiempo", name: "Organización del tiempo de trabajo", items: [14,15,16,17], cuts: [4,6,9,12] },
      { id: "liderazgo", name: "Liderazgo y relaciones en el trabajo", items: [23,24,25,28,29,30,31,32,33,34,35,36,37,38,39,40,44,45,46], cuts: [10,18,28,38] }
    ],
    domains: [
      { id: "condiciones", cat: "ambiente", name: "Condiciones en el ambiente de trabajo", items: [1,2,3], cuts: [3,5,7,9] },
      { id: "carga", cat: "factores", name: "Carga de trabajo", items: [4,5,6,7,8,9,10,11,12,13,41,42,43], cuts: [12,16,20,24] },
      { id: "control", cat: "factores", name: "Falta de control sobre el trabajo", items: [18,19,20,21,22,26,27], cuts: [5,8,11,14] },
      { id: "jornada", cat: "tiempo", name: "Jornada de trabajo", items: [14,15], cuts: [1,2,4,6] },
      { id: "interferencia", cat: "tiempo", name: "Interferencia en la relación trabajo-familia", items: [16,17], cuts: [1,2,4,6] },
      { id: "liderazgo", cat: "liderazgo", name: "Liderazgo", items: [23,24,25,28,29], cuts: [3,5,8,11] },
      { id: "relaciones", cat: "liderazgo", name: "Relaciones en el trabajo", items: [30,31,32,44,45,46], cuts: [5,8,11,14] },
      { id: "violencia", cat: "liderazgo", name: "Violencia", items: [33,34,35,36,37,38,39,40], cuts: [7,10,13,16] }
    ]
  };

  var G3_SPEC = {
    code: "g3",
    instrumentId: "nom035-g3-mx-1.0",
    title: "Guía de Referencia III (Más de 50 trabajadores)",
    totalItems: 72,
    finalCuts: [50, 75, 99, 140],
    categories: [
      { id: "ambiente", name: "Ambiente de trabajo", items: [1,2,3,4,5], cuts: [5,9,11,14] },
      { id: "factores", name: "Factores propios de la actividad", items: [6,7,8,9,10,11,12,13,14,15,16,23,24,25,26,27,28,29,30,35,36,65,66,67,68], cuts: [15,30,45,60] },
      { id: "tiempo", name: "Organización del tiempo de trabajo", items: [17,18,19,20,21,22], cuts: [5,7,10,13] },
      { id: "liderazgo", name: "Liderazgo y relaciones en el trabajo", items: [31,32,33,34,37,38,39,40,41,42,43,44,45,46,57,58,59,60,61,62,63,64,69,70,71,72], cuts: [14,29,42,58] },
      { id: "entorno", name: "Entorno organizacional", items: [47,48,49,50,51,52,53,54,55,56], cuts: [10,14,18,23] }
    ],
    domains: [
      { id: "condiciones", cat: "ambiente", name: "Condiciones en el ambiente de trabajo", items: [1,2,3,4,5], cuts: [5,9,11,14] },
      { id: "carga", cat: "factores", name: "Carga de trabajo", items: [6,7,8,9,10,11,12,13,14,15,16,65,66,67,68], cuts: [15,21,27,37] },
      { id: "control", cat: "factores", name: "Falta de control sobre el trabajo", items: [23,24,25,26,27,28,29,30,35,36], cuts: [11,16,21,25] },
      { id: "jornada", cat: "tiempo", name: "Jornada de trabajo", items: [17,18], cuts: [1,2,4,6] },
      { id: "interferencia", cat: "tiempo", name: "Interferencia en la relación trabajo-familia", items: [19,20,21,22], cuts: [4,6,8,10] },
      { id: "liderazgo", cat: "liderazgo", name: "Liderazgo", items: [31,32,33,34,37,38,39,40,41], cuts: [9,12,16,20] },
      { id: "relaciones", cat: "liderazgo", name: "Relaciones en el trabajo", items: [42,43,44,45,46,69,70,71,72], cuts: [10,13,17,21] },
      { id: "violencia", cat: "liderazgo", name: "Violencia", items: [57,58,59,60,61,62,63,64], cuts: [7,10,13,16] },
      { id: "reconocimiento", cat: "entorno", name: "Reconocimiento del desempeño", items: [47,48,49,50,51,52], cuts: [6,10,14,18] },
      { id: "pertenencia", cat: "entorno", name: "Insuficiente sentido de pertenencia e inestabilidad", items: [53,54,55,56], cuts: [4,6,8,10] }
    ]
  };

  function scoreGuia1(answers) {
    // answers: object { s1_1: true/false, ... } or array of 20 booleans/0/1
    var arr = [];
    if (Array.isArray(answers)) {
      arr = answers.map(function (v) { return v === true || v === 1 || v === "1" || v === "si" || v === "Sí"; });
    } else {
      GUIA1_SECTIONS.forEach(function (sec) {
        sec.items.forEach(function (it) {
          var v = answers && answers[it.id];
          arr.push(v === true || v === 1 || v === "1" || v === "si" || v === "Sí");
        });
      });
    }
    var s1 = arr.slice(0, 6).filter(Boolean).length;
    var s2 = arr.slice(6, 8).filter(Boolean).length;
    var s3 = arr.slice(8, 15).filter(Boolean).length;
    var s4 = arr.slice(15, 20).filter(Boolean).length;

    var stoppedEarly = (s1 === 0);
    var requiresClinicalReferral = !stoppedEarly && (s2 >= 1 || s3 >= 3 || s4 >= 2);
    var triggers = [];
    if (!stoppedEarly) {
      if (s2 >= 1) triggers.push("Sección II (Recuerdos persistentes: " + s2 + "/2 >= 1)");
      if (s3 >= 3) triggers.push("Sección III (Evitación: " + s3 + "/7 >= 3)");
      if (s4 >= 2) triggers.push("Sección IV (Afectación: " + s4 + "/5 >= 2)");
    }
    var itemized = [];
    var flatIdx = 0;
    GUIA1_SECTIONS.forEach(function (sec) {
      sec.items.forEach(function (it) {
        itemized.push({ section: sec.id, sectionTitle: sec.title, n: it.n, id: it.id, text: it.text, yes: !!arr[flatIdx] });
        flatIdx++;
      });
    });
    return {
      guide: "g1",
      instrumentId: "nom035-g1-mx-1.0",
      sections: { I: s1, II: s2, III: s3, IV: s4 },
      triggers: triggers,
      itemized: itemized,
      stoppedEarly: stoppedEarly,
      requiresClinicalReferral: requiresClinicalReferral,
      level: requiresClinicalReferral ? LEVELS.muy_alto : (s1 >= 1 ? LEVELS.bajo : LEVELS.nulo),
      summary: stoppedEarly
        ? "No se reportó exposición a acontecimientos traumáticos severos (Sección I = 0/6). No requiere valoración clínica adicional."
        : (requiresClinicalReferral
            ? "REQUIERE VALORACIÓN CLÍNICA (Numeral 5.5 y 5.6 NOM-035-STPS-2018): Exposición confirmada en Sección I (" + s1 + "/6) y umbral clínico superado en " + triggers.join(" y ") + ". Canalizar de forma confidencial al trabajador a IMSS, ISSSTE o médico/psicólogo institucional."
            : "Reportó exposición en Sección I (" + s1 + "/6), pero no cumple los umbrales clínicos de las Secciones II (>= 1), III (>= 3) ni IV (>= 2). Mantener vigilancia preventiva y canales de apoyo abiertos.")
    };
  }

  function computeValidity(rawChoices) {
    var valid = rawChoices.filter(function (v) { return v !== null && v !== undefined && isFinite(v); });
    if (valid.length < 10) return { longString: 0, irv: 0, flagged: false, reason: "" };
    var maxRun = 1, cur = 1;
    for (var i = 1; i < valid.length; i++) {
      if (valid[i] === valid[i - 1]) { cur++; if (cur > maxRun) maxRun = cur; }
      else cur = 1;
    }
    var mean = valid.reduce(function (a, b) { return a + b; }, 0) / valid.length;
    var sd = Math.sqrt(valid.reduce(function (a, b) { return a + Math.pow(b - mean, 2); }, 0) / valid.length);
    var threshold = valid.length >= 60 ? 22 : 16;
    var flagged = (maxRun >= threshold) || (sd < 0.35);
    return {
      longString: maxRun,
      irv: Number(sd.toFixed(3)),
      flagged: flagged,
      reason: flagged ? ("Patrón de respuesta uniforme detectado (racha=" + maxRun + ", DE=" + sd.toFixed(2) + ").") : ""
    };
  }

  function scoreGuide23(guide, responses, filters) {
    var spec = guide === "g2" ? G2_SPEC : G3_SPEC;
    var flt = filters || {};
    var clientesApplies = flt.clientes !== false;
    var jefeApplies = flt.jefe !== false;
    var clientesItems = guide === "g2" ? [41,42,43] : [65,66,67,68];
    var jefeItems = guide === "g2" ? [44,45,46] : [69,70,71,72];

    var pointsByItem = {};
    var rawUsed = [];
    var total = 0;

    for (var i = 1; i <= spec.totalItems; i++) {
      var skipC = !clientesApplies && clientesItems.indexOf(i) !== -1;
      var skipJ = !jefeApplies && jefeItems.indexOf(i) !== -1;
      if (skipC || skipJ) {
        pointsByItem[i] = 0;
        continue;
      }
      var rawVal = Array.isArray(responses) ? responses[i - 1] : (responses[i] != null ? responses[i] : responses["q" + i]);
      var num = Number(rawVal);
      if (!isFinite(num) || num < 0 || num > 4) {
        throw new Error("Falta respuesta válida en el reactivo " + i + " (" + spec.title + ").");
      }
      rawUsed.push(num);
      var pts = itemPoints(guide, i, num);
      pointsByItem[i] = pts;
      total += pts;
    }

    var categories = spec.categories.map(function (c) {
      var s = c.items.reduce(function (acc, it) { return acc + (pointsByItem[it] || 0); }, 0);
      var lvl = classifyBand(s, c.cuts);
      return { id: c.id, name: c.name, score: s, max: c.items.length * 4, level: lvl.code, levelLabel: lvl.label, color: lvl.color, bg: lvl.bg, textColor: lvl.textColor };
    });

    var domains = spec.domains.map(function (d) {
      var s = d.items.reduce(function (acc, it) { return acc + (pointsByItem[it] || 0); }, 0);
      var lvl = classifyBand(s, d.cuts);
      return { id: d.id, cat: d.cat, name: d.name, score: s, max: d.items.length * 4, level: lvl.code, levelLabel: lvl.label, color: lvl.color, bg: lvl.bg, textColor: lvl.textColor };
    });

    var itemsArr = guide === "g2" ? GUIA2_ITEMS : GUIA3_ITEMS;
    var domByItem = {};
    spec.domains.forEach(function (d) { d.items.forEach(function (itNo) { domByItem[itNo] = d.name; }); });
    var topItems = itemsArr.map(function (it) {
      return { n: it.n, text: it.text, domain: domByItem[it.n] || "", points: pointsByItem[it.n] || 0 };
    }).filter(function (x) { return x.points >= 3; }).sort(function (a, b) { return b.points - a.points || a.n - b.n; }).slice(0, 8);

    var finalLevel = classifyBand(total, spec.finalCuts);
    return {
      guide: guide,
      instrumentId: spec.instrumentId,
      title: spec.title,
      cFinal: total,
      maxScore: spec.totalItems * 4,
      level: finalLevel.code,
      levelLabel: finalLevel.label,
      color: finalLevel.color,
      bg: finalLevel.bg,
      textColor: finalLevel.textColor,
      action: finalLevel.action,
      filters: { clientes: clientesApplies, jefe: jefeApplies },
      categories: categories,
      domains: domains,
      pointsByItem: pointsByItem,
      topItems: topItems,
      validity: computeValidity(rawUsed)
    };
  }

  function scoreGuia2(responses, filters) { return scoreGuide23("g2", responses, filters); }
  function scoreGuia3(responses, filters) { return scoreGuide23("g3", responses, filters); }

  function scoreGroup(guide, records, opts) {
    opts = opts || {};
    var kMin = Number(opts.kMin) || 5;
    if (guide === "g1") {
      var g1List = (records || []).map(function (rec) {
        return rec.sections ? rec : scoreGuia1(rec.answers || rec.responses || rec);
      });
      var n1 = g1List.length;
      var exposed = g1List.filter(function (r) { return !r.stoppedEarly; }).length;
      var referral = g1List.filter(function (r) { return r.requiresClinicalReferral; }).length;
      return {
        guide: "g1", n: n1, exposedCount: exposed, referralCount: referral,
        referralPct: n1 ? Number(((referral / n1) * 100).toFixed(1)) : 0
      };
    }

    var spec = guide === "g2" ? G2_SPEC : G3_SPEC;
    var scored = [];
    (records || []).forEach(function (rec) {
      try {
        var r = rec.cFinal != null ? rec : scoreGuide23(guide, rec.responses || rec.answers || rec, rec.filters || {});
        scored.push({ area: (rec.area || "General").trim() || "General", res: r });
      } catch (e) {}
    });
    var n = scored.length;
    if (!n) return { guide: guide, title: spec.title, n: 0, flaggedCount: 0, cFinalMean: 0, level: "nulo", levelLabel: "Sin datos", categories: [], domains: [], areas: [], distribution: {} };

    var avgFinal = scored.reduce(function (a, x) { return a + x.res.cFinal; }, 0) / n;
    var finalLvl = classifyBand(avgFinal, spec.finalCuts);
    var dist = { nulo: 0, bajo: 0, medio: 0, alto: 0, muy_alto: 0 };
    var flaggedCount = 0;
    scored.forEach(function (x) {
      dist[x.res.level] = (dist[x.res.level] || 0) + 1;
      if (x.res.validity && x.res.validity.flagged) flaggedCount++;
    });

    var categories = spec.categories.map(function (c, idx) {
      var m = scored.reduce(function (a, x) { return a + x.res.categories[idx].score; }, 0) / n;
      var lvl = classifyBand(m, c.cuts);
      var highPct = (scored.filter(function (x) { return x.res.categories[idx].level === "alto" || x.res.categories[idx].level === "muy_alto"; }).length / n) * 100;
      return { id: c.id, name: c.name, mean: Number(m.toFixed(2)), level: lvl.code, levelLabel: lvl.label, color: lvl.color, bg: lvl.bg, highRiskPct: Number(highPct.toFixed(1)) };
    });

    var domains = spec.domains.map(function (d, idx) {
      var m = scored.reduce(function (a, x) { return a + x.res.domains[idx].score; }, 0) / n;
      var lvl = classifyBand(m, d.cuts);
      var highPct = (scored.filter(function (x) { return x.res.domains[idx].level === "alto" || x.res.domains[idx].level === "muy_alto"; }).length / n) * 100;
      return { id: d.id, cat: d.cat, name: d.name, mean: Number(m.toFixed(2)), level: lvl.code, levelLabel: lvl.label, color: lvl.color, bg: lvl.bg, highRiskPct: Number(highPct.toFixed(1)) };
    });

    var areaMap = {};
    scored.forEach(function (x) {
      if (!areaMap[x.area]) areaMap[x.area] = [];
      areaMap[x.area].push(x.res);
    });
    var rawAreas = Object.keys(areaMap).sort().map(function (aName) {
      var list = areaMap[aName];
      var am = list.reduce(function (a, r) { return a + r.cFinal; }, 0) / list.length;
      var al = classifyBand(am, spec.finalCuts);
      var ah = (list.filter(function (r) { return r.level === "alto" || r.level === "muy_alto"; }).length / list.length) * 100;
      return {
        area: aName, n: list.length, suppressed: list.length < kMin, secondarySuppressed: false,
        mean: Number(am.toFixed(2)), level: al.code, levelLabel: al.label, color: al.color, highRiskPct: Number(ah.toFixed(1))
      };
    });
    // Secondary Anti-Subtraction Suppression: if exactly 1 area is suppressed and >= 2 areas exist, also suppress the next-smallest area so subtracting visible areas from total cannot expose the small group.
    var primarySup = rawAreas.filter(function (a) { return a.suppressed; });
    if (primarySup.length === 1 && rawAreas.length >= 2) {
      var visibleSorted = rawAreas.filter(function (a) { return !a.suppressed; }).sort(function (a, b) { return a.n - b.n; });
      if (visibleSorted.length) {
        visibleSorted[0].suppressed = true;
        visibleSorted[0].secondarySuppressed = true;
      }
    }
    var areas = rawAreas.map(function (a) {
      if (a.suppressed) {
        return {
          area: a.area, n: null, suppressed: true, secondarySuppressed: a.secondarySuppressed,
          note: a.secondarySuppressed ? "Protegido (supresión secundaria anti-sustracción)" : "Protegido por confidencialidad (n < " + kMin + ")"
        };
      }
      return a;
    });

    // Top 8 critical items across the workforce (aggregated, 0-PII)
    var gItemsList = guide === "g2" ? GUIA2_ITEMS : GUIA3_ITEMS;
    var gDomByItem = {};
    spec.domains.forEach(function (d) { d.items.forEach(function (itNo) { gDomByItem[itNo] = d.name; }); });
    var topItems = gItemsList.map(function (it) {
      var sumP = 0, hiC = 0;
      scored.forEach(function (x) {
        var pts = (x.res.pointsByItem && x.res.pointsByItem[it.n] != null) ? x.res.pointsByItem[it.n] : 0;
        sumP += pts;
        if (pts >= 3) hiC++;
      });
      return { n: it.n, text: it.text, domain: gDomByItem[it.n] || "", meanPts: Number((sumP / n).toFixed(2)), unfavPct: Number(((hiC / n) * 100).toFixed(1)) };
    }).sort(function (a, b) { return b.meanPts - a.meanPts || b.unfavPct - a.unfavPct; }).slice(0, 8);

    return {
      guide: guide,
      instrumentId: spec.instrumentId,
      title: spec.title,
      n: n,
      flaggedCount: flaggedCount,
      cFinalMean: Number(avgFinal.toFixed(2)),
      level: finalLvl.code,
      levelLabel: finalLvl.label,
      color: finalLvl.color,
      bg: finalLvl.bg,
      action: finalLvl.action,
      distribution: dist,
      categories: categories,
      domains: domains,
      topItems: topItems,
      areas: areas
    };
  }

  // Official STPS PEC Capítulo 10 Tabla 1 (worker interviews during inspection)
  function calcPecInterviews(N) {
    var pop = Math.floor(Number(N) || 0);
    if (pop <= 0) return 0;
    if (pop <= 15) return 1;
    if (pop <= 50) return 2;
    if (pop <= 105) return 3;
    return Math.min(15, Math.ceil(pop / 35));
  }

  function decodeCompactRow(instId, compactStr, scoresJsonRaw) {
    var meta = {};
    try { meta = typeof scoresJsonRaw === "string" ? JSON.parse(scoresJsonRaw) : (scoresJsonRaw || {}); } catch (e) {}
    var area = meta.area || "General";
    var flt = meta.filters || {};
    var s = String(compactStr || meta.compact || "");
    if (instId === "nom035-g1-mx-1.0") {
      var arr1 = s.split("").slice(0, 20).map(function (c) { return c === "1"; });
      return { area: area, answers: arr1, filters: flt, sociodem: meta.sociodem || null };
    }
    var len = instId === "nom035-g2-mx-1.0" ? 46 : 72;
    var respObj = {};
    var hasClientes = false, hasJefe = false;
    var cStart = len === 46 ? 41 : 65, jStart = len === 46 ? 44 : 69;
    for (var i = 1; i <= len; i++) {
      var ch = s.charAt(i - 1);
      if (ch >= "0" && ch <= "4") {
        respObj[i] = Number(ch);
        if (i >= cStart && i < jStart) hasClientes = true;
        if (i >= jStart) hasJefe = true;
      }
    }
    return {
      area: area,
      responses: respObj,
      filters: { clientes: flt.clientes !== undefined ? !!flt.clientes : hasClientes, jefe: flt.jefe !== undefined ? !!flt.jefe : hasJefe },
      sociodem: meta.sociodem || null
    };
  }

  return {
    version: "1.1.0",
    source: "NOM-035-STPS-2018 (DOF, 23 de octubre de 2018)",
    LIKERT: LIKERT,
    LEVELS: LEVELS,
    LEVEL_ORDER: LEVEL_ORDER,
    GUIA1_SECTIONS: GUIA1_SECTIONS,
    GUIA2_FILTERS: GUIA2_FILTERS,
    GUIA2_ITEMS: GUIA2_ITEMS,
    GUIA3_FILTERS: GUIA3_FILTERS,
    GUIA3_ITEMS: GUIA3_ITEMS,
    G2_SPEC: G2_SPEC,
    G3_SPEC: G3_SPEC,
    calcSampleSize: calcSampleSize,
    calcPecInterviews: calcPecInterviews,
    decodeCompactRow: decodeCompactRow,
    itemPoints: itemPoints,
    scoreGuia1: scoreGuia1,
    scoreGuia2: scoreGuia2,
    scoreGuia3: scoreGuia3,
    scoreGroup: scoreGroup
  };
});

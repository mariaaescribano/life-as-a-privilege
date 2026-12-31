/**
 * Cuestionario «¿Cómo estás de verdad?» (/cierre-2026). Estructura y claves en `data/cierre2026.ts`.
 * Los textos de la intro, las preguntas, la presentación final, el «Gracias» y el PDF son de María.
 * PROVISIONALES (míos): los avisos de guardado/error, el marcador de posición del contacto, «Atrás/Siguiente/Saltar».
 */
export const cierre = {
  // ── Caja de antes de empezar ──
  "cierre.titulo": "Cuestionario: ¿Cómo estás de verdad?",
  "cierre.tituloPestana": "¿Cómo estás de verdad?",
  "cierre.intro.duracion": "Duración aproximada:",
  "cierre.intro.duracionValor": "2-3 minutos",
  "cierre.intro.1": "A veces estamos tan ocupados con llegar a todo que dejamos de preguntarnos cómo estamos nosotros.",
  "cierre.intro.2": "Este cuestionario es una invitación a parar, escucharte y descubrir qué necesitas cerrar en este final de 2026 para empezar el 2027.",
  "cierre.intro.pie": "10 preguntas · Respuestas privadas según la política de privacidad de la plataforma",
  "cierre.empezar": "Empezar",

  // ── Navegación ──
  "cierre.atras": "Atrás",
  "cierre.siguiente": "Siguiente",
  "cierre.saltar": "Saltar",
  "cierre.terminar": "Terminar",
  "cierre.progreso": "{n} de {total}",
  "cierre.bloqueEt": "Bloque {n}.",

  // ── Bloques ──
  "cierre.bloque.1": "Cómo te sientes",
  "cierre.bloque.2": "Cómo te cuidas",
  "cierre.bloque.3": "Cómo estás viviendo",
  "cierre.bloque.4": "Cómo te relacionas",
  "cierre.bloque.5": "Qué necesitas ahora",

  // ── Preguntas ──
  "cierre.p.q1.q": "En general, ¿cómo te has sentido emocionalmente durante las últimas semanas?",
  "cierre.p.q1.o.a": "Muy bien, me siento en equilibrio.",
  "cierre.p.q1.o.b": "Bien, aunque tengo días difíciles.",
  "cierre.p.q1.o.c": "Regular, con altibajos.",
  "cierre.p.q1.o.d": "Bastante desbordado/a.",
  "cierre.p.q1.o.e": "No sabría explicarlo.",

  "cierre.p.q2.q": "¿Sientes que estás disfrutando de las pequeñas cosas de tu día a día?",
  "cierre.p.q2.o.a": "Sí, las disfruto mucho.",
  "cierre.p.q2.o.b": "Bastante, aunque a veces me cuesta.",
  "cierre.p.q2.o.c": "De vez en cuando.",
  "cierre.p.q2.o.d": "Últimamente me cuesta encontrar esos momentos.",

  "cierre.p.q3.q": "¿Estás dedicando tiempo suficiente a ti y a tus necesidades?",
  "cierre.p.q3.o.a": "Sí, suelo priorizarme.",
  "cierre.p.q3.o.b": "A veces, aunque podría hacerlo más.",
  "cierre.p.q3.o.c": "Me cuesta encontrar tiempo para mí.",
  "cierre.p.q3.o.d": "Casi siempre dejo mis necesidades para después.",

  "cierre.p.q4.q": "¿Cómo dirías que estás gestionando tus emociones?",
  "cierre.p.q4.o.a": "Las reconozco y sé cómo gestionarlas.",
  "cierre.p.q4.o.b": "Generalmente bien, aunque algunas me cuestan.",
  "cierre.p.q4.o.c": "Me cuesta entender lo que siento.",
  "cierre.p.q4.o.d": "A menudo me sobrepasan.",

  "cierre.p.q5.q": "¿Sientes que tu vida va en una dirección que te hace sentir bien?",
  "cierre.p.q5.o.a": "Sí, estoy donde quiero estar.",
  "cierre.p.q5.o.b": "En general sí, aunque hay cosas que cambiaría.",
  "cierre.p.q5.o.c": "Tengo dudas sobre hacia dónde voy.",
  "cierre.p.q5.o.d": "Siento que necesito hacer algunos cambios.",

  "cierre.p.q6.q": "¿Cómo te encuentras de motivación y energía en tu día a día?",
  "cierre.p.q6.o.a": "Con energía y motivación.",
  "cierre.p.q6.o.b": "Bien, aunque tengo momentos de cansancio.",
  "cierre.p.q6.o.c": "Me cuesta mantener la motivación.",
  "cierre.p.q6.o.d": "Me siento agotado/a con frecuencia.",

  "cierre.p.q7.q": "¿Sientes que tienes personas con las que puedes ser tú mismo/a y hablar de lo que te preocupa?",
  "cierre.p.q7.o.a": "Sí, cuento con personas de confianza.",
  "cierre.p.q7.o.b": "Sí, pero no siempre comparto lo que siento.",
  "cierre.p.q7.o.c": "Me cuesta abrirme con los demás.",
  "cierre.p.q7.o.d": "A menudo siento que tengo que afrontar las cosas solo/a.",

  "cierre.p.q8.q": "¿Hay algo de tu vida emocional o personal que lleves tiempo queriendo cambiar o trabajar?",
  "cierre.p.q8.o.a": "Sí, hay cosas que necesito atender.",
  "cierre.p.q8.o.b": "Lo he pensado, pero no sé por dónde empezar.",
  "cierre.p.q8.o.c": "No lo tengo claro.",
  "cierre.p.q8.o.d": "Ahora mismo me siento bastante bien.",

  "cierre.p.q9.q": "¿Cómo te sentirías ante la posibilidad de recibir apoyo psicológico?",
  "cierre.p.q9.o.a": "Me gustaría dar ese paso.",
  "cierre.p.q9.o.b": "Me lo he planteado, pero tengo dudas.",
  "cierre.p.q9.o.c": "Me gustaría informarme mejor.",
  "cierre.p.q9.o.d": "Ahora mismo no lo considero necesario.",

  "cierre.p.q10.q": "¿Qué crees que necesitas más en este momento?",
  "cierre.p.q10.o.a": "Entender mejor lo que me pasa.",
  "cierre.p.q10.o.b": "Aprender a gestionar mis emociones.",
  "cierre.p.q10.o.c": "Mejorar mi autoestima y mis relaciones.",
  "cierre.p.q10.o.d": "Encontrar apoyo profesional.",
  "cierre.p.q10.o.e": "Dedicarme más tiempo y cuidarme.",

  // ── Presentación final (María) ──
  "cierre.hola.titulo": "¡Hola! Soy María 🤎",
  "cierre.hola.1": "Soy estudiante de Psicología y cuento con más de 1.000 horas de formación en psicoterapia.",
  "cierre.hola.2": "Creo profundamente que **somos mucho más que las adaptaciones que hemos tenido que desarrollar para sobrevivir**.",
  "cierre.hola.3": "**¿Necesitas apoyo psicológico, pero te da miedo no conectar con la persona que te acompañe?**",
  "cierre.hola.4": "Podemos tener una primera llamada sin coste para conocernos, sin ningún compromiso.",
  "cierre.hola.5": "Déjame tu correo electrónico, teléfono (incluyendo el prefijo internacional) o usuario de Instagram.",
  "cierre.hola.6": "Me encantará conocerte. 🤎",
  "cierre.contactoPh": "Tu correo, teléfono (con prefijo) o usuario de Instagram",
  "cierre.pdf": "Descargar en pdf mis respuestas",
  "cierre.acabar": "Acabar",

  // ── Después de «Acabar» (María) ──
  "cierre.gracias.1": "Gracias por dedicarte estos minutos.",
  "cierre.gracias.2": "Tus respuestas pueden ayudarte a identificar aspectos de tu vida a los que quizá necesitas prestar más atención.",
  "cierre.gracias.3": "Recuerda que no necesitas llegar al límite para pedir ayuda.",
  "cierre.gracias.4": "¿Quieres seguir dando pequeños pasos para cuidar de ti?",
  "cierre.gracias.si": "Sí",
  "cierre.gracias.rehacer": "Rehacer el test",
  "cierre.gracias.instagram": "Consejos psicológicos",

  // ── Guardado ──
  "cierre.error.titulo": "No hemos podido guardarlas todavía",
  "cierre.error.texto": "Tus respuestas siguen en este dispositivo y no se pierden. Comprueba tu conexión e inténtalo de nuevo.",
  "cierre.error.reintentar": "Reintentar",
  "cierre.pdf.generando": "Preparando el PDF…",
  "cierre.pdf.error": "No se ha podido preparar el PDF. Inténtalo de nuevo.",

  // ── El PDF («Tu resumen personal») ──
  "cierre.pdf.titulo": "Tu resumen personal",
  "cierre.pdf.sub": "Así estabas al final de 2026",
  "cierre.pdf.intro": "Aquí tienes un resumen de tus respuestas para que puedas volver a él más adelante y ver cómo ha evolucionado tu bienestar.",
  "cierre.pdf.respuesta": "Tu respuesta:",
  "cierre.pdf.notas": "Notas",
  "cierre.pdf.panel.titulo": "Guárdalo y vuelve en 2027",
  "cierre.pdf.panel.texto": "Dedícate de nuevo este momento de reflexión y observa qué ha cambiado, qué has avanzado y qué nuevos retos o necesidades tienes.",
  "cierre.pdf.cta.titulo": "¿Te gustaría contar con acompañamiento psicológico?",
  "cierre.pdf.cta.texto": "Si sientes que necesitas apoyo para entender lo que te pasa, gestionar tus emociones o afrontar algún momento de tu vida, estoy aquí para escucharte.",
  "cierre.pdf.instagram": "Escríbeme por Instagram",
  "cierre.pdf.whatsapp": "Hablemos por WhatsApp",
  "cierre.pdf.pie": "Soy estudiante de Psicología y me estoy formando para acompañar a las personas en el cuidado de su bienestar emocional.",
} as const;

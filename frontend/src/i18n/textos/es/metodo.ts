/**
 * El Recorrido (/metodo) — piezas COMPARTIDAS por las ocho disciplinas.
 *
 * Aquí va el andamiaje que sale en todas las páginas: el índice, la marca de
 * leído, el visor de cómic, los botones de ayuda, los modales de pago y los
 * popups de ilustraciones. El contenido propio de cada disciplina (las lecturas,
 * los tests, las fichas) NO cabe en un diccionario de cadenas: eso va en
 * ficheros `.en.ts` paralelos, como en `OrganosFisiologia.en.ts`.
 */
export const metodo = {
  // ── Índice del mapa ────────────────────────────────────────────────────
  "metodo.indice": "Índice",
  "metodo.indiceMapa": "Índice del mapa",
  "metodo.abrirIndice": "Abrir índice del mapa",

  // ── Marca de leído ─────────────────────────────────────────────────────
  /** En femenino: acompaña a «viñeta», «ficha», «ilustración». */
  "metodo.leida": "Leída",

  // ── Visor de cómic ─────────────────────────────────────────────────────
  "metodo.volverMenu": "Volver al menú",
  "metodo.vinetaProximamente": "Viñeta {n} próximamente",

  // ── Botones de ayuda de cada paso (AyudaRecorrido) ─────────────────────
  "metodo.ayuda.orientacion": "Orientación",
  "metodo.ayuda.ejemplo": "Ejemplo",
  "metodo.ayuda.orientacionLibre": "Orientación de acceso libre",
  "metodo.ayuda.cursoPronto": "El curso estará disponible pronto.",
  "metodo.ayuda.prefieresCompania": "Agendando una llamada",
  "metodo.ayuda.recorreConmigo":
    "Recorre el camino conmigo. Agenda una llamada · horario peninsular España",
  /** Rótulos de la ficha de un arquetipo (astrología dentro de psicología). */
  "metodo.ayuda.herida": "Herida",
  "metodo.ayuda.arquetipo": "Arquetipo",
  "metodo.ayuda.relacion": "Relación",

  // ── Compromisos (psicología, y su recordatorio en otras disciplinas) ───
  "metodo.compromiso.noOlvides": "No olvides tus compromisos contigo mismo",
  "metodo.compromiso.tuCompromiso": "Tu compromiso contigo",
  "metodo.compromiso.loQueNecesite": "Lo que necesité que nadie pudo darme",
  "metodo.compromiso.comoDarmelo": "Cómo puedo empezar a dármelo hoy",
  "metodo.compromiso.mio": "Mi compromiso",
  "metodo.compromiso.noLoOlvides": "No lo olvides",
  "metodo.compromiso.recordatorio":
    "Esto es lo que te comprometiste a vivir en Autoconocimiento. Que te acompañe mientras diseñas tu día.",
  "metodo.compromiso.presente": "Lo tengo presente",
  "metodo.compromiso.ver": "Ver mi compromiso",

  // ── Popups de ilustraciones ────────────────────────────────────────────
  "metodo.ilustraciones": "Ilustraciones",
  "metodo.ilustracionesDe": "Ilustraciones de {disciplina}",
  "metodo.ilustracionesElige": "Elige un capítulo para empezar a leer.",
  "metodo.ilustracionesPronto": "Las ilustraciones de {disciplina} llegarán muy pronto.",
  "metodo.leer": "Leer",
  "metodo.ver": "Ver",
  "metodo.nutriIlustraciones": "Todos los cómics de Alimentación reunidos. Pulsa uno para leerlo.",

  // ── Cursos de la disciplina ────────────────────────────────────────────
  "metodo.cursosOrientativos": "Cursos orientativos de {disciplina}",
  "metodo.cursosPronto": "Pronto encontrarás aquí los cursos de {disciplina}.",
  "metodo.cursosIntro": "Si quieres profundizar en {disciplina}, estos cursos te acompañan paso a paso.",
  /** Estado vacío de la página de cursos: dos frases, título y explicación. */
  "metodo.cursosPreparando": "Estoy preparando los cursos",
  "metodo.cursosDe": "Cursos de {disciplina}",
  "metodo.cursosAvanzadosPronto":
    "Pronto podrás profundizar aquí con cursos avanzados de {disciplina}. Mientras tanto, continúa el Mapa con la siguiente disciplina.",

  // ── «Crea tus propios apuntes» · la pantalla compartida ────────────────
  // Solo los rótulos de la pantalla: los capítulos del cuaderno (su título y su
  // resumen) los pone cada disciplina en su `libroApuntes…`, y de momento van
  // en español —el PDF entero se compone en español—.
  "metodo.apuntes.portada": "La portada",
  "metodo.apuntes.astro.teoria": "Teoría de Astrología",
  "metodo.apuntes.astro.carta": "Tu carta astral",
  "metodo.apuntes.queTeLlevas": "Qué te llevas",
  "metodo.apuntes.todo": "Todo",
  "metodo.apuntes.nada": "Nada",
  "metodo.apuntes.foto": "foto",
  "metodo.apuntes.fotos": "fotos",
  "metodo.apuntes.comoLoQuieres": "Cómo lo quieres",
  "metodo.apuntes.conFotos": "Con ilustraciones",
  "metodo.apuntes.conFotosPie": "como se ve en la web",
  "metodo.apuntes.soloTexto": "Solo texto",
  "metodo.apuntes.soloTextoPie": "ligero para el móvil",
  "metodo.apuntes.sinMarcar": "No has marcado nada todavía: elige arriba lo que quieres llevarte.",
  /** El resumen de abajo: «3 capítulos · 12 ilustraciones · unos 4,2 MB». */
  "metodo.apuntes.capitulo": "capítulo",
  "metodo.apuntes.capitulos": "capítulos",
  "metodo.apuntes.nIlustraciones": "{n} ilustraciones",
  "metodo.apuntes.sinIlustraciones": "sin ilustraciones",
  "metodo.apuntes.unos": "unos {peso}",
  "metodo.apuntes.preparandoFotos": "Preparando las ilustraciones… {hechas}/{total}",
  "metodo.apuntes.componiendo": "Componiendo el cuaderno… {hechas}/{total}",
  "metodo.apuntes.error":
    "No hemos podido montar el PDF. Vuelve a intentarlo; si sigue fallando, prueba sin ilustraciones.",
  "metodo.apuntes.descargar": "Descargar mis apuntes",
  "metodo.apuntes.verlo": "Verlo antes",
  "metodo.apuntes.cerrar": "Cerrar",

  // ── Botones que salen de un cómic hacia el paso siguiente ──────────────
  "metodo.irA": "Ir a {destino}",
  "metodo.destino.nutrientes": "los nutrientes",
  "metodo.destino.moleculas": "Moléculas",
  "metodo.destino.hambre": "El hambre",
  "metodo.destino.plato": "Tu plato",
  "metodo.destino.microbiota": "la microbiota",
  "metodo.destino.test": "el test",

  // ── Botones del recorrido de NUTRICIÓN ─────────────────────────────────
  // El NOMBRE del paso va suelto, sin flecha: el mismo nombre sirve para el
  // botón de ir (`Nombre →`) y para el de volver (`← Nombre`), que es como
  // aparece en cada página vecina. Así un paso se escribe una vez.
  "metodo.nutri.paso.nutricion": "Alimentación",
  "metodo.nutri.paso.macro": "Macronutrientes",
  "metodo.nutri.paso.macroCorto": "Macro",
  "metodo.nutri.paso.micro": "Micronutrientes",
  "metodo.nutri.paso.microCorto": "Micro",
  "metodo.nutri.paso.quimicos": "Químicos",
  "metodo.nutri.paso.microbiota": "Microbiota",
  "metodo.nutri.paso.hambre": "El hambre",
  "metodo.nutri.paso.ultraprocesados": "Los ultraprocesados",
  "metodo.nutri.paso.ultraCorto": "Ultraprocesados",
  "metodo.nutri.paso.plato": "Tu plato",
  "metodo.nutri.paso.platoCrear": "Crea tu plato",
  "metodo.nutri.paso.calorias": "Tus calorías",
  "metodo.nutri.paso.azucar": "Tu azúcar",
  "metodo.nutri.paso.test": "Test",
  "metodo.nutri.paso.dia": "Diseña tu día",
  "metodo.nutri.paso.macros": "Valores nutricionales",
  "metodo.nutri.paso.mitos": "Preguntas y mitos",
  /** Frase bajo el header de la página de mitos. */
  "metodo.nutri.mitos.intro":
    "Estas son algunas de las preguntas y mitos que más se repiten. Toca cada uno para descubrir qué dice de verdad la ciencia.",
  /** ── Página «Los ultraprocesados» ────────────────────────────────────────
   *  Ojo al tono: NO es una lista de venenos. La tesis es que el daño está en
   *  cómo está hecha la comida, no en una molécula concreta, y las fichas van
   *  ordenadas por lo sólido que es el dato. Si se reescribe algo de aquí,
   *  que no se pierda eso. */
  "metodo.nutri.ultra.tesis":
    "",
  "metodo.nutri.ultra.intro":
    "Un ultraprocesado no es comida con cosas añadidas. Es una formulación industrial hecha con sustancias que ya no reconocerías por separado, diseñada para que sea barata, dure meses y no puedas parar.",
  "metodo.nutri.ultra.ensayoEtiqueta": "El experimento que lo demostró",
  "metodo.nutri.ultra.ensayoDato": "+500 kcal al día",
  "metodo.nutri.ultra.ensayoTexto":
    "En 2019, un equipo del Instituto Nacional de Salud de Estados Unidos encerró a veinte voluntarios y les dio dos semanas de comida ultraprocesada y dos semanas de comida sin procesar. Las mismas calorías ofrecidas, los mismos macronutrientes, la misma sal y el mismo azúcar sobre el papel, y podían comer todo lo que quisieran. Con los ultraprocesados comieron unas 500 kcal más al día y ganaron casi un kilo en dos semanas. Con la comida de verdad lo perdieron.",
  "metodo.nutri.ultra.ensayoPie":
    "Hall et al., Cell Metabolism, 2019. Nadie les escondió nada: es la comida la que hace que comas más.",
  "metodo.nutri.ultra.etiquetaTitulo": "Cómo leer una etiqueta",
  "metodo.nutri.ultra.etiquetaIntro":
    "Si solo te llevas una cosa de esta página, que sea esta. Cuatro señales que puedes usar hoy mismo, con el envase en la mano.",
  "metodo.nutri.ultra.fichasTitulo": "Qué llevan de verdad",
  "metodo.nutri.ultra.fichasIntro":
    "Casi todo lo que viene ahora está autorizado a las dosis que se usan, y por eso están agrupadas por lo segura que es la evidencia y no por lo que asustan. Toca cada una para leer qué se sabe, y qué todavía no.",
  "metodo.nutri.ultra.cierre":
    "Cada aditivo se aprueba solo, en su ensayo, a su dosis. Pero tú no te comes uno: te comes quince a la vez, tres veces al día, durante cuarenta años. Esa suma no la ha estudiado nadie.",
  "metodo.nutri.paso.origen": "La creación de los alimentos",
  "metodo.nutri.paso.cursos": "Cursos",
  /** Los dos nombres largos que solo se ven en el Índice. */
  "metodo.nutri.paso.prediabetes": "Test de prevención",
  "metodo.nutri.paso.cursosProfundizar": "Cursos para profundizar",
  "metodo.nutri.paso.biblioteca": "Biblioteca",
  "metodo.nutri.paso.bibliotecaTitulo": "Biblioteca de Alimentación",
  "metodo.nutri.paso.hambreTitulo": "El hambre: una mirada holística",
  "metodo.nutri.paso.microbiotaTitulo": "La microbiota",
  "metodo.nutri.paso.platoTitulo": "Crea el plato de Harvard",
  "metodo.nutri.paso.caloriasTitulo": "Tus calorías y macros",
  "metodo.nutri.paso.origenTitulo": "¿Cómo se crean los alimentos?",

  // ── Nutrición · la Biblioteca ──────────────────────────────────────────
  "metodo.nutri.biblioteca.intro":
    "Esenciales de la nutrición. Elige por dónde empezar.",
  "metodo.nutri.biblioteca.molecular": "Alimentación molecular",
  "metodo.nutri.biblioteca.molecularPie":
    "Elige y descubre las moléculas con las que está hecho.",
  "metodo.nutri.biblioteca.ilustracionesPie":
    "Todos los cómics de Alimentación reunidos.",
  "metodo.nutri.biblioteca.respuestas": "Respuestas",
  "metodo.nutri.biblioteca.respuestasPie":
    "Las preguntas y mitos más frecuentes.",

  // ── Nutrición · sueltos de los pasos ───────────────────────────────────
  "metodo.nutri.entendido": "Entendido",
  "metodo.nutri.tocaMolecula": "Toca cada molécula para ver qué hace dentro de ti.",
  // Entradilla de cada una de las dos páginas de nutrientes.
  "metodo.nutri.macroIntro":
    "",
  "metodo.nutri.microIntro":
    "No aportan ni una caloría, pero sin ellos, nada de lo anterior importa.",
  /** Bajo el header de macronutrientes cuando YA están los 7 revisados. */
  "metodo.nutri.macroCompletado": "Enhorabuena, ya los conoces a todos. Puedes continuar.",
  "metodo.nutri.macroBloqueo": "Revisa todos los macronutrientes para desbloquear",
  "metodo.nutri.microBloqueo": "Descubre todos los micronutrientes primero",
  "metodo.nutri.quimicosBloqueo": "Descubre todos los químicos primero",
  // La senda de los nutrientes (SendaNutrientes): se andan en fila.
  "metodo.nutri.senda.progreso": "{hechos} de {total} del camino",
  "metodo.nutri.senda.bloqueado": "Lee el grupo anterior para abrir este",
  "metodo.nutri.verIlustracion": "Ver explicación",
  "metodo.nutri.foto": "Foto",
  "metodo.nutri.crearAlimento": "Crea tu alimento",
  "metodo.nutri.microbiotaIntro":
    "No estás viendo bacterias. Estás viendo a los habitantes de tu intestino.",
  "metodo.nutri.microbiotaMoleculas":
    "Tres de las moléculas más importantes que fabrican las bacterias de tu intestino.",
  /** «Crea el plato de Harvard». */
  "metodo.nutri.platoIntro":
    "Pulsa cada parte del plato para ver sus alimentos y arrástralos encima. Construye un plato equilibrado con algo de cada grupo.",
  "metodo.nutri.platoHecho": "¡Plato equilibrado! 🎉 Tienes algo de cada grupo.",
  "metodo.nutri.platoVaciar": "Vaciar plato",
  "metodo.nutri.platoArrastra": "Arrastra estos alimentos al plato",
  /** «Valores nutricionales». */
  "metodo.nutri.macros.lema": "Aprende lo que de verdad te ayudará a ser tu mejor versión...",
  "metodo.nutri.macros.intro":
    "Siempre nos han dicho que las calorías es lo importante, pero en verdad lo importante son los valores nutricionales.",
  "metodo.nutri.macros.cuantosGramos": "¿Cuántos gramos crees que lleva esta ración?",
  "metodo.nutri.macros.comprobar": "Comprobar",
  "metodo.nutri.macros.tuApuesta": "Tu apuesta (hueco) y el dato real (macizo)",
  "metodo.nutri.macros.otraRonda": "Otra ronda de diez",
  "metodo.nutri.macros.ronda": "Ronda",
  /** Frase de cierre de «El hambre», sobre el turquesa y sin caja. */
  "metodo.nutri.hambreCierre":
    "Lo has visto tú mismo; te reconstruyes con lo que comes, ¿cómo eliges hoy reconstruirte?",

  // ── Nutrición · «¿De dónde vienen los nutrientes?» ─────────────────────
  // Título y frase corta de cada una de las seis lecturas del paso. Están en
  // claves porque el array de lecturas (comicsOrigenNutrientes.ts) se calcula al
  // importar el módulo: un texto ya resuelto ahí se quedaría congelado en el
  // idioma con el que arrancó la página.
  "metodo.nutri.origen.ciclos.titulo": "Los grandes ciclos de la naturaleza",
  "metodo.nutri.origen.ciclos.resumen":
    "El agua, el carbono, el oxígeno, el nitrógeno y el fósforo dando vueltas: tus átomos son prestados.",
  "metodo.nutri.origen.tierra.titulo": "La tierra y la raíz",
  "metodo.nutri.origen.tierra.resumen":
    "Cómo sale un mineral de una roca, se disuelve en el suelo y entra en una planta.",
  "metodo.nutri.origen.planta.titulo": "Una planta por dentro",
  "metodo.nutri.origen.planta.resumen":
    "Dos tuberías, una pared de fibra y una despensa. Y sube el agua sin tener corazón.",
  "metodo.nutri.origen.hoja.titulo": "Una hoja por dentro",
  "metodo.nutri.origen.hoja.resumen":
    "La fábrica: aire, agua y luz entran; salen comida y el oxígeno que respiras.",
  "metodo.nutri.origen.fruta.titulo": "La fruta, la verdura y sus colores",
  "metodo.nutri.origen.fruta.resumen":
    "De la flor al fruto, la orden de madurar y qué hace cada color.",
  "metodo.nutri.origen.animal.titulo": "Cuando el nutriente pasa por un animal",
  "metodo.nutri.origen.animal.resumen":
    "La otra rama: la cadena, lo que el animal concentra, la B12 y el omega-3 que era de un alga.",

  // ── Calculadora de calorías (botones de elección) ──────────────────────
  "metodo.nutri.act.sentada": "Sobre todo sentada/o",
  "metodo.nutri.act.andando": "De pie o andando",
  "metodo.nutri.act.fisico": "Trabajo físico",
  "metodo.nutri.int.suave": "Suave",
  "metodo.nutri.int.moderado": "Moderado",
  "metodo.nutri.int.intenso": "Intenso",
  "metodo.nutri.obj.mantener": "Mantener",
  "metodo.nutri.obj.perder": "Perder grasa",
  "metodo.nutri.obj.ganar": "Ganar músculo",
  "metodo.nutri.macro.proteina": "Proteína",
  "metodo.nutri.macro.hidratos": "Hidratos",
  "metodo.nutri.macro.grasa": "Grasa",
  "metodo.crearCelula": "Crea la célula",

  // ── Biblioteca de alimentos (nutrición) ────────────────────────────────
  "metodo.alimentos.materiales": "Los nutrientes de los alimentos",
  "metodo.alimentos.elige": "Elige un alimento y descubre de qué moléculas está hecho.",
  "metodo.alimentos.todos": "Todos los alimentos",
  "metodo.alimentos.deQueEstaHecho": "De qué está hecho",
  "metodo.alimentos.moleculas": "Las moléculas que lo forman",

  // ── Sueltos de los pasos ───────────────────────────────────────────────
  "metodo.tocaEjemplo": "Toca un ejemplo para añadirlo",
  "metodo.tocaCadaUna": "Toca cada una",
  "metodo.guardadoOk": "Guardado ✓",
  "metodo.foto": "FOTO",
  "metodo.subiendo": "Subiendo…",
  "metodo.sinPiezas": "Sin piezas.",
  "metodo.borrarHerida": "Borrar herida",
  "metodo.uniendose": "…uniéndose…",
  "metodo.volverAHacer": "↺ Volver a hacer",
  "metodo.tusCelulas": "Nuestras células",
  "metodo.celulasPronto": "Pronto podrás explorar las células de este órgano.",
  "metodo.cartaParaTi": "Tu carta para ti",
  "metodo.cartaCuandoVuelvas": "Para cuando vuelvas a sentirte bloqueado:",
  "metodo.porQueExiste": "¿Por qué existe Life as a Privilege?",

  // ── Astrología · los nueve pasos del recorrido ─────────────────────────
  // Cada clave es el título de una página: lo pintan su cabecera, el índice y
  // los botones «anterior/siguiente» que llevan hasta ella. Los `…Corto` son la
  // versión de móvil, cuando el largo no cabe de una línea en un botón.
  /** Botón «volver» de un paso 2 hacia la portada de su disciplina. */
  "metodo.introCorto": "Intro",
  "metodo.astro.paso.astrologia": "Astrología",
  "metodo.astro.paso.introduccion": "Tu Carta Astral",
  "metodo.astro.sinDisciplina": "Tienes que abrir la disciplina de Astrología.",
  "metodo.camino.astro.lectura": "{nombre}, esta es una lectura del plan que tu alma diseñó para ti.",
  "metodo.camino.epica.psicologia": "Todo lo que viviste te trajo hasta aquí. Ahora toca entenderlo.",
  "metodo.camino.epica.ayurveda": "Hace miles de años, la India ya sabía que cada ser es único.",
  "metodo.camino.epica.tcm": "Cuerpo y naturaleza, un mismo ciclo: el camino que China lleva siglos recorriendo.",
  "metodo.camino.epica.fisiologia": "Eres la obra más compleja que existe, y estás a punto de conocerte por dentro.",
  "metodo.camino.epica.nutricion": "Lo que comes se convierte en ti. Vamos a descubrir cómo.",
  "metodo.camino.epica.cabala": "La espiritualidad hecha arquitectura.",
  "metodo.camino.epica.cultura": "Miremos el pasado para valorar el presente.",
  "metodo.astro.intro.cartaTexto": "{nombre}, esta es tu Carta Astral, tu mapa diseñado por tu alma para guiarte en esta vida.\nJuntos vamos a ir desglosándola.",
  "metodo.astro.intro.datosTexto": "{nombre}, para poder leer tu Carta Astral, busca muy bien la hora y la ciudad en la que naciste. Cuanto más preciso sea, mejor saldrá la lectura.",
  "metodo.astro.intro.apuntes1": "No hace falta que tomes apuntes,",
  "metodo.astro.intro.apuntes2": "al final lo tendrás todo en pdf",
  // PROVISIONAL (elegidos con María): los nombres de las 12 Áreas del camino de Astrología.
  "metodo.astro.area.1.nombre": "Tu nacimiento",
  "metodo.astro.area.2.nombre": "Tus recursos",
  "metodo.astro.area.3.nombre": "Tu mente",
  "metodo.astro.area.4.nombre": "Tu hogar",
  "metodo.astro.area.5.nombre": "Tu creatividad",
  "metodo.astro.area.6.nombre": "Tu día a día",
  "metodo.astro.area.7.nombre": "Tus vínculos",
  "metodo.astro.area.8.nombre": "Tus profundidades",
  "metodo.astro.area.9.nombre": "Tu sentido",
  "metodo.astro.area.10.nombre": "Tu vocación",
  "metodo.astro.area.11.nombre": "Tus amistades",
  "metodo.astro.area.12.nombre": "Tu transgeneracional",
  "metodo.astro.area.titulo": "Área {n}",
  // PROVISIONAL: aviso mientras un Área no tenga su texto (se escribe en components/metodo/astrologiaAreas.ts).
  "metodo.astro.area.pendiente": "El texto de esta área está pendiente.",
  "metodo.astro.paso.historia": "Historia",
  "metodo.camino.empezar": "EMPEZAR",
  "metodo.header.alCamino": "Camino",
  "metodo.astro.paso.bienvenida": "Bienvenida",
  "metodo.astro.paso.sintesis": "Despedida",
  "metodo.astro.paso.apuntes": "Crea tus apuntes personales",
  "metodo.astro.lectura.intro": "{nombre}, estos son los puntos de tu carta que considero más importantes.",
  "metodo.astro.sintesis.intro": "{nombre}, esto es lo que no debes olvidar de tu carta...",
  "metodo.astro.paso.trio": "Ascendente, Sol y Luna",
  "metodo.astro.trio.intro": "{nombre}, antes de continuar, recuerda: la **Luna** simboliza tu emocionalidad y tu seguridad; el **Sol** representa tu propósito y tu mejor versión; y el **Ascendente** representa la energía del camino hacia esa mejor versión.",
  "metodo.astro.paso.explicacion": "Explicaciones",
  "metodo.astro.historia.intro": "La Astrología es una disciplina milenaria nacida en una de las más antiguas civilizaciones. Conocer su historia te gustará y te ayudará a entender el poder que tiene conocer en profundidad tu Carta Astral.",
  "metodo.astro.historia.leer": "Leer el cómic",
  "metodo.astro.historia.reel": "Ver el reel",
  "metodo.astro.explica.intro": "Todos habitan en ti. Más adelante vamos a ver cómo se reflejan en tu vida y en tu ser. Si quieres profundizar en alguno haz click.",
  "metodo.astro.regencias.titulo": "TABLA DE REGENCIAS DE LOS DIOSES",
  "metodo.astro.regencias.verTabla": "Ver tabla",
  "metodo.astro.regencias.verRueda": "Ver círculo",
  "metodo.astro.explica.signos": "Signos",
  "metodo.astro.explica.casas": "Casas",
  "metodo.astro.explica.planetas": "Planetas",
  "metodo.astro.explica.aspectos": "Aspectos",
  "metodo.astro.paso.loPrimero": "Lo primero de tu carta",
  "metodo.astro.paso.loPrimeroCorto": "Lo primero",
  "metodo.astro.paso.arquetipos": "Arquetipos",
  "metodo.astro.paso.puntosClave": "Puntos clave",
  "metodo.astro.paso.casas": "Casas",
  "metodo.astro.paso.aspectos": "Aspectos",
  "metodo.astro.paso.pdf": "Tu carta en PDF",
  "metodo.astro.paso.pdfCorto": "PDF",
  "metodo.astro.paso.llamada": "Llamada",
  "metodo.astro.paso.cursos": "Cursos",
  "metodo.astro.camino.frase": "La Astrología tiene más de 5000 años, descubre sus fundamentos tradicionales.",

  // ── Astrología · arquetipos (el popup de «Luna en Géminis») ────────────
  "metodo.astro.textoNoDisponible": "Texto de {arquetipo} aún no disponible.",
  "metodo.astro.signoSinElegir": "Signo aún no elegido",
  "metodo.astro.casaSinElegir": "Casa aún no elegida",
  "metodo.astro.leer": "Leer",
  "metodo.astro.yaLeido": "Ya leído",
  "metodo.astro.yaLeida": "Ya leída",
  "metodo.astro.leida": "Leída",
  "metodo.astro.completado": "Completado",
  "metodo.astro.regente": "Regente",
  "metodo.astro.regenteCorto": "Reg.",
  "metodo.astro.giraLaRueda": "Gira la rueda o toca una Casa",
  "metodo.astro.sinAspectos": "No hay aspectos calculados todavía.",
  "metodo.astro.aspectoSinLectura":
    "Aún no he escrito la lectura de este aspecto. Estará disponible pronto.",
  "metodo.astro.casaSinLectura":
    "Aún no he escrito la lectura de esta Casa. Estará disponible pronto.",
  "metodo.astro.profundizarSinTexto":
    "El texto de profundización para esta combinación aún no está disponible. Lo añadiré pronto.",
  /** Bloqueo secuencial de los aspectos: se lee planeta a planeta. */
  "metodo.astro.terminaAspectosDe":
    "Termina de leer los aspectos de {planeta} para desbloquear este planeta.",
  "metodo.astro.pulsaEstrella": "Pulsa sobre cada estrella para descubrirlos.",
  "metodo.astro.puntosClavePronto": "Tus puntos clave aparecerán aquí muy pronto.",
  /** El lema va aparte: se pinta más fuerte y en blanco encima del resto. */
  "metodo.astro.llamadaLema": "Haz las paces contigo.",
  "metodo.astro.llamadaIntro":
    "No te quedes con dudas. Integra todas las partes de ti.",
  "metodo.astro.pdfIntro": "Tuya para siempre.",
  "metodo.astro.pdfTitular": "Toda tu carta, página a página",
  "metodo.astro.pdfSinLecturas":
    "Tu carta todavía no tiene lecturas escritas. En cuanto estén, aquí podrás descargarla completa.",
  "metodo.astro.pdfDescargado":
    "Descargado. Si no lo ves, mira en la carpeta de descargas de tu navegador.",
  "metodo.astro.pdfAviso":
   "No cierres la página hasta que no se haya descargado.",
   "metodo.astro.releer": "Releer",

  // ── Astrología · «Lo primero de tu carta» (Sol · Luna · Ascendente) ────
  "metodo.astro.trioIntro":
    "Tu carta se lee por partes, y esta es la primera: tu **Luna** (el trato que recibiste por parte de tu madre y tu mundo emocional), tu **Sol** (tu esencia) y tu **Ascendente** (cómo percibes el mundo).",
  "metodo.astro.trioLeeLosTres": "Lee los tres para continuar",
  "metodo.astro.trioLeeLosTresTooltip": "Lee tu Sol, tu Luna y tu Ascendente antes de seguir",
  "metodo.astro.trioQueEs1":
    "Ya has conocido a los doce Signos, que de una forma u otra viven en ti. Aquí empiezas por los tres arquetipos más básicos de la Astrología: tu Ascendente, tu Sol y tu Luna.",
  "metodo.astro.trioQueEs2":
    "Léetelos con calma: esto es el calentamiento. En cuanto termines seguirás con el resto de tus arquetipos.",

  // ── Astrología · «Arquetipos» (la rueda de la carta) ───────────────────
  "metodo.astro.arquetiposQueEs1":
    "Tu carta astral de nacimiento completa.",
  "metodo.astro.arquetiposQueEs2":
    "Lee cada Planeta sin prisa. Cada uno de ellos es un conjunto de características, capacidades, dones y conflictos que habitan en ti.",
  "metodo.astro.leidoBoton": "Leído",
  "metodo.astro.leeTodosArquetipos": "Para continuar, primero lee todos tus arquetipos",
  "metodo.astro.leeTodosLosPlanetas": "Lee todos los planetas antes de continuar",
  "metodo.astro.cartaEnLectura":
    "Estoy leyendo tu carta. Cuando esté lista se te hará saber a través de un email y podrás acceder a tu lectura especializada.",

  // ── Astrología · la llamada ────────────────────────────────────────────
  "metodo.astro.reservaLlamada": "Agenda tu llamada de Astrología",

  // ── Astrología · ajustar a mano un cuerpo de la carta ──────────────────
  // Quirón, Lilith y los Nodos no siempre los da la efemérides: este popup
  // (EditarCuerpoModal) deja escribir su grado.
  "metodo.astro.ajustar.titulo": "Ajustar grados manualmente",
  "metodo.astro.ajustar.nodos":
    "Si editas el Nodo Norte, el Sur se sincroniza automáticamente (siempre 180° opuesto).",
  "metodo.astro.ajustar.cuerpo": "Cuerpo",
  "metodo.astro.ajustar.signo": "Signo",
  "metodo.astro.ajustar.grado": "Grado (0-29)",
  "metodo.astro.ajustar.minutos": "Minutos (0-59)",
  "metodo.astro.ajustar.errorGrado": "El grado dentro del Signo debe estar entre 0 y 29",
  "metodo.astro.ajustar.errorMinutos": "Los minutos deben estar entre 0 y 59",
  "metodo.astro.ajustar.errorGuardar": "No se pudo guardar",

  // ── Astrología · datos de nacimiento ───────────────────────────────────
  "metodo.astro.fechaNacimiento": "Fecha de nacimiento",
  "metodo.astro.horaNacimiento": "Hora de nacimiento",
  "metodo.astro.dia": "Día",
  "metodo.astro.mes": "Mes",
  "metodo.astro.anio": "Año",
  "metodo.astro.pais": "País",
  "metodo.astro.paisEj": "Ej: España",
  "metodo.astro.lugar": "Lugar (ciudad)",
  "metodo.astro.lugarEj": "Ej: Madrid",
  "metodo.astro.region": "Región / provincia",
  "metodo.astro.regionEj": "Ej: Comunidad de Madrid",
  // ── El tercer cómic de la entrada: «¿Qué es una carta astral?» ──
  // ── Volver a los datos desde «Lo primero de tu carta» ──
  "metodo.astro.comicPlanetas": "Planetas",
  "metodo.astro.queEsCarta": "¿Qué es una carta astral?",
  "metodo.astro.cambiar": "Cambiar",
  "metodo.astro.seguroDatos": "¿Seguro que estos son tus datos?",
  "metodo.astro.volverRevisar": "Volver a revisar",
  "metodo.astro.aspectosPulsa": "Cada aspecto es una relación entre dos planetas. Pulsa para leer.",

  // ── Puertas de entrada de cada disciplina ──────────────────────────────
  // El aviso legal («esto no sustituye a un profesional») lo llevan casi todas:
  // el encabezado es el mismo y el cuerpo cambia según la disciplina.
  "metodo.gate.avisoImportante": "Aviso importante",
  "metodo.gate.importante": "Importante",

  "metodo.gate.psico.intro":
    "Nuestra historia marca nuestra Vida, todo lo que no hemos gestionado o que hemos callado sigue pulsando y guiando nuestro pensamiento. En este mapa te conocerás en profundidad y verás con claridad dónde estás, por qué y para qué. El propósito es volver a unir tus fragmentaciones.",
  "metodo.gate.psico.noIndividual": "Se recomienda no hacer este mapa de manera individual.",
  "metodo.gate.psico.noIndividualTexto":
    "Aunque si llevas años en terapia y trabajando en ti, es posible. Sea como sea, siempre tendrás el botón abajo a la derecha por si necesitas mi ayuda.",
  "metodo.gate.psico.aviso1": "Este mapa no sustituye una terapia psicológica ni una evaluación profesional.",
  "metodo.gate.psico.aviso2":
    "Su propósito es ayudarte a ordenar tu historia, comprender mejor tus patrones y construir una narrativa más consciente sobre tu Vida.",
  "metodo.gate.psico.aviso3":
    "Si estás atravesando un momento de sufrimiento importante o necesitas apoyo especializado, te recomiendo buscar ayuda profesional.",
  "metodo.gate.psico.titulo": "Vuelve a ti",

  "metodo.gate.ayurveda.intro1":
    "El Ayurveda enseña que cada persona nace con una constitución única —su Doṣha— y que la salud es el equilibrio de esa naturaleza.",
  "metodo.gate.ayurveda.intro2":
    "Esta tercera etapa de El Mapa es para reconocer tu constitución, entender tus desequilibrios y aprender a vivir en armonía contigo mismo.",
  "metodo.gate.ayurveda.aviso1":
    "El Ayurveda es un saber milenario de autoconocimiento, no un sustituto de la medicina.",
  "metodo.gate.ayurveda.aviso2":
    "Su propósito en El Mapa es ayudarte a observar tu constitución y tus hábitos, y a cuidarte con más conciencia día a día.",
  "metodo.gate.ayurveda.aviso3":
    "Ante cualquier síntoma o problema de salud, consulta siempre con un profesional sanitario.",
  "metodo.gate.ayurveda.titulo": "Equilibra tu naturaleza",

  "metodo.gate.tcm.intro1":
    "La Medicina Tradicional China lleva miles de años observando la naturaleza y al ser humano. Según esta visión, la salud es el equilibrio dinámico entre tu cuerpo, tus emociones y el entorno que te forma.",
  "metodo.gate.tcm.intro2":
    "En este mapa descubrirás tu equilibrio actual entre los cinco elementos, aprenderás a reconocer tus desequilibrios y sabrás cómo cuidarte desde esta sabiduría milenaria.",
  "metodo.gate.tcm.aviso1": "Este mapa tiene un fin educativo y de autoconocimiento.",
  "metodo.gate.tcm.aviso2":
    "No constituye un diagnóstico clínico ni sustituye la valoración realizada por un profesional cualificado en medicina tradicional china o en medicina convencional. Si atraviesas un problema de salud, busca acompañamiento profesional.",

  "metodo.gate.fisio.intro1":
    "No tenemos un cuerpo: somos un cuerpo. Todo lo que existe —incluido tú— está construido a partir de las mismas partículas que nacieron en el corazón de las estrellas.",
  "metodo.gate.fisio.intro2":
    "En este recorrido descenderás hasta lo más pequeño que te forma y volverás a subir, nivel a nivel, hasta el milagro entero que eres. Empecemos por el principio de todo.",

  "metodo.gate.nutri.intro1":
    "En esta disciplina explorarás cómo eres lo que comes; para ser exactos, eres lo que absorbes. Descubrirás cómo las moléculas que componen tus alimentos están al servicio de tu reconstrucción o de tu destrucción.",
  "metodo.gate.nutri.intro2":
    "Aquí no hay juicios: ningún alimento es, por sí mismo, bueno o malo, pero sus moléculas sí pueden ser dañinas o beneficiosas. Comprenderás cómo las moléculas de tu comida se transforman, literalmente, en ti.",
  "metodo.gate.nutri.aviso":
    "Todo lo que encontrarás aquí es contenido educativo para que entiendas mejor tu cuerpo y tu alimentación. No sustituye el consejo médico. Si de verdad necesitas una ayuda concreta con tu dieta —por una condición, un objetivo de salud o cualquier duda personal— acude a un profesional (médico o dietista-nutricionista colegiado) que pueda acompañarte de forma individual.",

  "metodo.gate.cabala.intro1":
    "La Cábala es una de las tradiciones místicas más antiguas; es un mapa simbólico de cómo la luz infinita desciende hasta la materia y de cómo el alma puede recorrer ese mismo camino de vuelta a su origen.",
  "metodo.gate.cabala.corazon": "Su corazón es el",
  "metodo.gate.cabala.arbol": "Árbol de la Vida",
  "metodo.gate.cabala.intro2":
    ": diez esferas —las sefirot— unidas por senderos que representan las fuerzas que nos habitan. En este recorrido las iremos descubriendo una a una, para reconocerlas en ti y que estén al servicio de tu crecimiento personal.",

  "metodo.gate.cultura.ultimoPaso": "El último paso de",
  "metodo.gate.cultura.elMapa": "El Mapa",
  "metodo.gate.cultura.intro1":
    ". Recorre la historia de la filosofía, la medicina, la religión y de la humanidad en su mayor parte. Recordar de dónde venimos es lo que nos permite comprender dónde estamos y sembrar, entre todos, un futuro más hermoso.",
  "metodo.gate.cultura.intro2":
    "Quizá casi todo ya fue pensado y dicho alguna vez. A nosotros nos corresponde recordarlo, comprenderlo y traer esa sabiduría de vuelta al presente.",

  // ── Nutrición · calorías y macros ──────────────────────────────────────
  "metodo.nutri.caloriasIntro":
    "Cada cuerpo necesita una cantidad distinta de energía. Calcula tu propia medición: tus calorías diarias y cómo repartir los macronutrientes según tu objetivo.",
  "metodo.nutri.sexo": "Sexo",
  "metodo.nutri.mujer": "Mujer",
  "metodo.nutri.hombre": "Hombre",
  "metodo.nutri.edad": "Edad",
  "metodo.nutri.peso": "Peso",
  "metodo.nutri.altura": "Altura",
  "metodo.nutri.diaADia": "Tu día a día",
  "metodo.nutri.ejercicio": "Ejercicio",
  "metodo.nutri.diasSemana": "Días por semana",
  "metodo.nutri.diasSem": "días/sem",
  "metodo.nutri.calculaParaSeguir": "Calcula tus calorías para continuar",
  "metodo.nutri.proteinas": "Proteínas",
  "metodo.nutri.hidratos": "Hidratos",
  "metodo.nutri.grasas": "Grasas",
  "metodo.nutri.minutosSesion": "Minutos por sesión",
  "metodo.nutri.alMenosUnDia": "Pon al menos 1 día para contar el ejercicio.",
  "metodo.nutri.objetivo": "Objetivo",
  "metodo.nutri.objetivoDiario": "Tu objetivo diario aproximado",
  "metodo.nutri.guardadoSigue": "Guardado. Ya puedes seguir con el resto del recorrido.",
  "metodo.nutri.caloriasAviso":
    "Este cálculo es orientativo y con fin educativo. Es una estimación estadística: tus necesidades reales pueden variar. No sustituye la valoración de un profesional de la nutrición.",

  // ── Nutrición · test de prevención ─────────────────────────────────────
  "metodo.nutri.prediabetes": "Prediabetes: qué es y qué no",
  "metodo.nutri.tusDatos": "Tus datos",
  "metodo.nutri.anos": "años",
  "metodo.nutri.usamosTusCalorias": "Usamos lo que ya nos contaste en «Tus calorías»:",
  "metodo.nutri.corregirNoCambia": "Corregirlos aquí no cambia el cálculo de tus calorías.",
  "metodo.nutri.tuCintura": "Tu cintura",
  "metodo.nutri.perimetro": "Perímetro",
  "metodo.nutri.comoMedirme": "Cómo medirme",
  "metodo.nutri.noPuedoMedirme": "Ahora no puedo medirme",
  "metodo.nutri.sinCintura":
    "Sin este dato el test funciona igual, pero puede quedarse corto: la cintura es uno de los factores que más pesa. Si puedes, vuelve con una cinta métrica.",
  "metodo.nutri.tuPuntuacion": "Tu puntuación",
  "metodo.nutri.queHariaYo": "Qué haría yo ahora",
  "metodo.nutri.recuerdaSinCintura":
    "Recuerda que has hecho el test sin medirte la cintura: tu puntuación real podría ser algo más alta.",
  "metodo.nutri.loQueNoElegiste": "Lo que no elegiste",
  "metodo.nutri.loQueNoElegisteTexto":
    "Tu edad y tu familia no se cambian, y no dicen absolutamente nada de cómo te cuidas. Aparecen solo para que veas de dónde sale el número. Que sumen es justo la razón por la que conviene cuidar lo de abajo, que sí depende de ti.",
  "metodo.nutri.enTuMano": "Lo que está en tu mano",
  "metodo.nutri.enTuManoNada":
    "Nada de lo que puntúa en tu resultado depende de tus hábitos: ya estás haciendo bien la parte que te toca. Sigue así.",

  // ── Nutrición · «Diseña tu día» ────────────────────────────────────────
  "metodo.dia.primeroCalorias": "Primero, tus calorías",
  "metodo.dia.primeroCaloriasTexto":
    "Para diseñar tu día necesitamos saber cuánta energía necesitas. Calcula tu objetivo y vuelve: repartiremos esas calorías entre tus comidas.",
  "metodo.dia.calcular": "Calcular mis calorías →",
  "metodo.dia.repartePre":
    "Aprender a comer es saber **cuánto** y **cómo**. Reparte tus",
  "metodo.dia.repartePost":
    "entre las comidas del día y dale a tu cuerpo —es decir, a ti— lo que de verdad necesitas.",
  "metodo.dia.tuDiaSuma": "Tu día suma",
  "metodo.dia.arrastraAqui": "Arrastra alimentos aquí",
  "metodo.dia.eligeArrastra": "Elige buenos alimentos · arrástralos a cada comida",
  // En móvil no se arrastra: se toca el alimento y se elige la comida en un popup.
  "metodo.dia.eligeToca": "Elige buenos alimentos · tócalos para añadirlos",
  "metodo.dia.tocaParaAnadir": "Toca un alimento de abajo para añadirlo aquí",
  "metodo.dia.aQueComida": "¿A qué comida lo añades?",
  "metodo.dia.creaAlimento": "Crea tu alimento",
  "metodo.dia.elTuyo": "el tuyo, las veces que quieras",
  "metodo.dia.aOjo": "A ojo:",
  "metodo.dia.porRacion": "por ración",
  "metodo.dia.seAnadiraAlGrupo": "Se añadirá al grupo «{grupo}».",
  "metodo.dia.aTuMedida": "a tu medida",
  "metodo.dia.manoBascula":
    "Tu mano es tu báscula: un puño ≈ una ración de fruta o cereal cocido · la palma ≈ tu proteína · el pulgar ≈ una cucharada de grasa · dos manos ahuecadas ≈ tus verduras. Aprende a mirar el plato, no la báscula. Esto es orientativo y educativo; no sustituye a un profesional.",
  "metodo.dia.susMoleculas": "Sus moléculas",
  "metodo.dia.loHasCreado": "Este alimento lo has creado tú.",
  "metodo.dia.deQueEs": "De qué es (opcional, %)",
  "metodo.dia.crearAlimento": "Crear alimento",
  "metodo.dia.cuantasComidas": "¿Cuántas comidas haces al día?",
  "metodo.dia.verFicha": "Ver ficha",
  "metodo.dia.nombre": "Nombre",
  "metodo.dia.nombreEj": "p. ej. fruta, arroz, lentejas…",
  "metodo.dia.kcalRacion": "kcal por ración",
  "metodo.dia.kcalEj": "p. ej. 320",
  "metodo.dia.racionG": "Ración (g)",
  "metodo.dia.medirAOjo": "Cómo medirla a ojo (opcional)",
  "metodo.dia.medirEj": "p. ej. un puño",
  "metodo.dia.carb": "Carb.",
  "metodo.dia.proteina": "Proteína",
  "metodo.dia.grasa": "Grasa",

  // ── Medicina China · textos de página (no van en cómic) ────────────────
  /** Apertura de la página del taoísmo: la cita y la intro bajo el header. */
  "metodo.tcm.tao.titulo": "Taoísmo",
  "metodo.tcm.tao.citaApertura": "«El Tao que puede ser nombrado no es el Tao eterno.»",
  "metodo.tcm.tao.citaAperturaAutor": "— Lao-Tse",
  "metodo.tcm.tao.intro1":
    "El taoísmo no es una religión: es una forma de mirar. Lao-Tse llamó Tao al «camino», el orden natural que rige todo lo que existe. De esa mirada nace lo que ya has recorrido: el Qi que nos une, el Yin y el Yang que se equilibran, los cinco elementos que se generan y se controlan.",
  "metodo.tcm.tao.intro2":
    "No son normas que haya que obedecer, sino cómo funciona la naturaleza. Puedes ignorarlas, igual que puedes ignorar la gravedad: la diferencia la paga tu cuerpo.",
  /** Cierre de la página del taoísmo: una sola frase blanca, abajo del todo
   *  (el box de «¿qué es curarse?» se quitó). */
  "metodo.tcm.tao.cierreFrase": "La salud es el resultado natural de dejar de estorbarse.",
  /** Intro y nota al pie de la página del Qigong. */
  "metodo.tcm.qigong.intro": "Qi (氣) es la energía que circula por ti. Gong (功) es el trabajo constante.",
  "metodo.tcm.qigong.nota":
    "El qigong es una práctica de salud, no un tratamiento: acompaña, no sustituye. Si estás embarazada, tienes hipertensión no controlada, una hernia, vértigos o una lesión reciente, adapta las posturas con alguien que sepa antes de hacerlas por tu cuenta.",
  "metodo.tcm.qigong.titulo": "Qigong",
  /** La línea del Dao Yin (la franja que abre su cómic). */
  "metodo.tcm.qigong.daoYinLinea":
    "La integración en el ser humano de la energía femenina del Dao (Dios)",
  /** Las tres regulaciones (三調): la base de cualquier práctica. */
  "metodo.tcm.qigong.reg.cuerpo": "Regular el cuerpo",
  "metodo.tcm.qigong.reg.cuerpoTexto":
    "Pies al ancho de las caderas, rodillas blandas, coxis abajo, coronilla arriba. Antes de mover nada, colócate.",
  "metodo.tcm.qigong.reg.respiracion": "Regular la respiración",
  "metodo.tcm.qigong.reg.respiracionTexto":
    "Por la nariz, al vientre, lenta y silenciosa. No la fuerces: acompáñala hasta que sea larga sola.",
  "metodo.tcm.qigong.reg.mente": "Regular la mente",
  "metodo.tcm.qigong.reg.menteTexto":
    "La atención dentro del movimiento, no en la lista de la compra. Cuando las tres se funden, eso es la práctica (三調合一).",
  /** Qué es (y qué no es) el qigong. Tres frases; ni una más. */
  "metodo.tcm.qigong.queEs1":
    "En China no es una moda: es la cuarta rama de su medicina, junto con la acupuntura, la farmacopea y la dietética. Se practica en los parques a las siete de la mañana.",
  "metodo.tcm.qigong.queEs2":
    "El movimiento es lento a propósito: la lentitud te obliga a sostener, y sostener es lo que mueve el Qi.",
  "metodo.tcm.qigong.queEs3": "No busca fuerza, busca circulación. No te añade nada: te desatasca.",

  // ── Medicina China · Tu cocina diaria ──────────────────────────────────
  // El contenido (los gestos, el principio y las veinte formas de cocinar) va
  // en tcmCocinaContenido(.en).ts; aquí solo los rótulos de la página.
  "metodo.tcm.cocina.titulo": "Tu cocina diaria",
  "metodo.tcm.cocina.cita":
    "«El médico excelente trata primero la enfermedad mediante la alimentación; solo cuando la alimentación no basta, utiliza medicamentos.»",
  "metodo.tcm.cocina.citaAutor": "— Sun Simiao,",
  "metodo.tcm.cocina.citaObra": "Qianjin Yaofang",
  "metodo.tcm.cocina.gestoHoy": "Un gesto para hoy",
  "metodo.tcm.cocina.dameOtro": "Dame otro",
  "metodo.tcm.cocina.hechoHoy": "Hecho hoy",
  "metodo.tcm.cocina.loHagoHoy": "Lo hago hoy",
  "metodo.tcm.cocina.formas": "Formas de cocinar",
  "metodo.tcm.cocina.aviso":
    "Todo esto tiene un fin educativo y de autocuidado: no sustituye la valoración de un profesional cualificado ni un tratamiento médico.",

  // ── Medicina China · la página de cada elemento ────────────────────────
  // Los rótulos de los diez «momentos» y de la guía práctica. El contenido de
  // cada elemento (las siete secciones) va en tcmElementosContenido(.en).ts.
  "metodo.tcm.el.elemento": "El elemento",
  "metodo.tcm.el.rige": "Qué rige",
  "metodo.tcm.el.funciones": "Funciones",
  "metodo.tcm.el.equilibrio": "En equilibrio",
  "metodo.tcm.el.exceso": "En exceso",
  "metodo.tcm.el.deficiencia": "En deficiencia",
  /** Los tres veredictos de la valoración (carga contra recursos). «En
   *  equilibrio» comparte rótulo con la sección de arriba. */
  "metodo.tcm.el.enCarga": "En carga",
  "metodo.tcm.el.teSostiene": "Te sostiene",
  "metodo.tcm.el.desequilibrio": "Señales de desequilibrio",
  "metodo.tcm.el.cuidarlo": "Cómo cuidarlo",
  "metodo.tcm.el.guia": "Guía práctica",
  "metodo.tcm.el.test": "¿Cómo está este elemento en ti?",
  /** Los tres cuestionarios que se responden dentro del cómic de cada elemento. */
  "metodo.tcm.el.cuestionario": "Cuestionario",
  "metodo.tcm.el.respondeEscala": "Puntúa cada frase de 0 a 4.",
  "metodo.tcm.el.frasesHechas": "respondidas",
  "metodo.tcm.el.guiaNutricion": "Nutrición",
  "metodo.tcm.el.guiaEvitar": "Evita",
  "metodo.tcm.el.guiaEstiloDeVida": "Estilo de Vida",
  "metodo.tcm.el.guiaEjercicio": "Ejercicio",
  "metodo.tcm.el.guiaTerapia": "Terapia",
  "metodo.tcm.el.guiaDescanso": "Mejor momento para descansar",
  "metodo.tcm.el.laEstrella": "La estrella",
  "metodo.tcm.el.atras": "‹ Atrás",
  "metodo.tcm.el.seguir": "Seguir ›",
  "metodo.tcm.el.heLeido": "He leído ✓",
  "metodo.tcm.el.respondeTest": "Responde el mini-test para terminar",

  // ── Medicina China · nombres de paso (los botones de los cómics) ────────
  "metodo.tcm.paso.elementos": "Los 5 elementos",
  "metodo.tcm.paso.diagnostico": "Valoración final",
  "metodo.tcm.paso.taoismo": "Taoísmo",
  "metodo.tcm.paso.cocina": "Tu cocina",
  "metodo.tcm.paso.qigong": "Qigong",
  "metodo.tcm.paso.lengua": "Lee tu lengua",
  "metodo.tcm.paso.cursos": "Cursos",
  /** Nombre largo del paso 2 (el del índice y del header de su página). El
   *  corto, «Los 5 elementos», es el que cabe en un botón de al lado. */
  "metodo.tcm.paso.cincoElementos": "Los Cinco Elementos",
  "metodo.tcm.paso.ciclos": "Los ciclos",

  "metodo.tcm.paso.constitucion": "Tu Constitución",

  // ── Medicina China · Tu Constitución (paso 3) ──────────────────────────
  // Los textos de las cinco constituciones y las frases del test NO están
  // aquí: son contenido y viven en tcmConstitucion.ts (en español, como los
  // tres cuestionarios de cada elemento).
  "metodo.tcm.constitucion.intro":
    "Los cuestionarios de cada elemento miden tu estado actual. Tu constitución es el elemento de fondo, el que casi no cambia con los años.",
  "metodo.tcm.constitucion.repetir": "Repetir el test",
  "metodo.tcm.constitucion.bloqueo":
    "Haz el test para seguir: los ciclos y la valoración se leen sabiendo ya cuál es tu constitución.",
  "metodo.tcm.constitucion.hecho": "Test completado",
  "metodo.tcm.constitucion.hechoTexto":
    "Tu constitución ya está calculada: la tienes arriba, con los cinco porcentajes. Puedes repetir el test cuando quieras.",
  "metodo.tcm.constitucion.si": "Sí",
  "metodo.tcm.constitucion.no": "No",
  "metodo.tcm.constitucion.llevas": "{hechas} de {total}",
  "metodo.tcm.constitucion.seGuardaSolo":
    "Se guarda solo según respondes: si lo dejas a medias, al volver sigue donde lo dejaste.",
  "metodo.tcm.constitucion.faltan":
    "Te faltan {faltan} frases para ver tu constitución.",
  "metodo.tcm.constitucion.verResultado": "Ver mi resultado ↑",
  "metodo.tcm.constitucion.resultado": "Has hecho el test y este es tu resultado",
  "metodo.tcm.constitucion.saberMas": "Saber más →",
  "metodo.tcm.constitucion.tuElemento": "Tu constitución",
  "metodo.tcm.constitucion.segundo": "Y detrás",
  "metodo.tcm.constitucion.laTuya": "La tuya",
  "metodo.tcm.constitucion.leAtrae": "Lo que le atrae",
  "metodo.tcm.constitucion.leIncomoda": "Lo que le incomoda",
  "metodo.tcm.constitucion.nudos": "Sus nudos",
  "metodo.tcm.constitucion.nudosPie":
    "Las dos mitades son verdad a la vez: por eso aprietan.",
  "metodo.tcm.constitucion.cuerpo": "Por dónde avisa su cuerpo",
  "metodo.tcm.constitucion.enSuLuz": "En su luz",
  "metodo.tcm.constitucion.enSuSombra": "En su sombra",
  "metodo.tcm.constitucion.aviso":
    "Ningún elemento es mejor que otro, y nadie es un elemento puro: eres los cinco, con uno que suena más fuerte.",
  /** Paso 5 (aprender a leer una lengua). El 6, donde se lee la propia, es
   *  `metodo.tcm.paso.lengua`. */
  "metodo.tcm.paso.tuLengua": "Tu lengua",
  "metodo.tcm.paso.apuntes": "Crea tus apuntes",
  "metodo.tcm.paso.apuntesCorto": "Tus apuntes",

  // ── Medicina China · Los Cinco Elementos (la estrella, paso 2) ──────────
  "metodo.tcm.elementos.queSon": "¿Qué son los Cinco Elementos?",
  "metodo.tcm.elementos.orden":
    "Los elementos se abren en orden (Madera → Fuego → Tierra → Metal → Agua). Al leer cada uno, se marca con ✓.",
  "metodo.tcm.elementos.testsPendientes": "Rellena los tests de los cinco elementos para continuar",

  // ── Medicina China · Los ciclos (paso 3) ───────────────────────────────
  // Los dos ciclos salen también en la Valoración final, con los mismos
  // rótulos: de ahí que no vivan en la página.
  "metodo.tcm.ciclos.titulo": "Los Ciclos",
  "metodo.tcm.ciclos.intro":
    "Los Cinco Elementos no viven aislados: se relacionan en dos ciclos. Cuando fluyen, hay equilibrio; cuando se alteran, aparece el desequilibrio. Toca cada flechita para descubrir la relación.",
  "metodo.tcm.ciclos.nota":
    "En el ciclo generador la energía avanza por el perímetro (Madera → Fuego → Tierra → Metal → Agua). En el ciclo de control cruza la estrella: cada elemento frena al que tiene enfrente para mantener el conjunto en armonía.",
  "metodo.tcm.ciclos.flechitas": "Toca todas las flechitas para descubrir cada relación",
  "metodo.tcm.ciclos.sheng": "Ciclo generador",
  "metodo.tcm.ciclos.ke": "Ciclo de control",
  /** El verbo del título de una relación: «La Madera GENERA el Fuego». En
   *  inglés no lleva artículos: «Wood generates Fire». */
  "metodo.tcm.ciclos.genera": "genera",
  "metodo.tcm.ciclos.controla": "controla a",

  // ── Medicina China · Valoración final (paso 4) ──────────────────────────
  "metodo.tcm.diag.cita":
    "«Antes de sanar a alguien, pregúntale si está dispuesto a renunciar a las cosas que lo enferman.»",
  "metodo.tcm.diag.citaAutor": "— Hipócrates",
  "metodo.tcm.diag.iluminados": "Los elementos iluminados son los que hoy cargan con más de lo que pueden sostener.",
  "metodo.tcm.diag.barras":
    "Cada elemento tira hacia un lado: hacia arriba si lo que te pesa gana a tus recursos, hacia abajo si tus recursos ganan y ese elemento te sostiene. Cuanto más cerca de la línea, más en equilibrio.",
  /** Pie del box de barras: de dónde sale el número. */
  "metodo.tcm.diag.formula":
    "El número es la resta: lo que ese elemento te pesa hoy (tu respuesta al estrés y tus rasgos) menos lo que te da (tu capacidad de adaptación).",
  /** Los dos elementos de más carga neta. */
  "metodo.tcm.diag.tipos": "Por dónde te adaptas",
  "metodo.tcm.diag.tipoPrimario": "Principal",
  "metodo.tcm.diag.tipoSecundario": "Secundario",
  "metodo.tcm.diag.tiposTexto":
    "Cuando la Vida te exige, tu cuerpo y tu ánimo responden sobre todo a través de estos dos elementos: son los que hoy soportan más carga.",
  /** Box de la constitución: quién eres de fondo, cruzado con la carga de hoy.
   *  {el}, {fondo} y {hoy} se sustituyen por el nombre del elemento. */
  "metodo.tcm.diag.constitucion": "Y de fondo, tu constitución",
  "metodo.tcm.diag.constitucionTexto":
    "Las barras de arriba dicen lo que te pasa hoy. Esto dice quién eres, y casi no cambia con los años: es el suelo sobre el que se lee todo lo demás.",
  "metodo.tcm.diag.constEres": "Tu constitución",
  "metodo.tcm.diag.constMismo":
    "Tu constitución y lo que hoy más te pesa son el mismo elemento: el {el}. Lo que te define se te está haciendo cuesta arriba, y por eso el cansancio te suena tan tuyo. Cuidar al {el} es aquí cuidarte a ti.",
  "metodo.tcm.diag.constDistinto":
    "Tu fondo es {fondo} y lo que hoy más te pesa es {hoy}: la carga no viene de tu carácter, sino de una temporada que te está pidiendo algo que no es tu terreno. Apóyate en el {fondo}, que es de lo que estás hecho, para sostener al {hoy}.",
  "metodo.tcm.diag.repasa":
    "Repasa cada relación con calma. Todas te interesan, pues todas forman parte de ti.",
  "metodo.tcm.diag.aviso":
    "Esta valoración tiene un fin educativo y de autoconocimiento. No constituye un diagnóstico clínico ni sustituye la valoración de un profesional cualificado.",
  /** Cuando un elemento no tiene su mini-test respondido. */
  "metodo.tcm.diag.sinDatos": "sin datos",
  "metodo.tcm.diag.sinDatosSuficientes": "sin datos suficientes",

  // ── Medicina China · La lectura de la lengua (paso 5) ───────────────────
  // Las variantes de lengua (el color, la forma, la saburra…) NO van aquí:
  // son contenido y viven en tcmLenguaContenido(.en).ts.
  "metodo.tcm.lengua.titulo": "La lectura de la lengua",
  "metodo.tcm.lengua.intro":
    "La lengua es el espejo de las vísceras.",
  "metodo.tcm.lengua.comoMirar": "Cómo mirar tu lengua",
  "metodo.tcm.lengua.mirar1": "Por la mañana, antes de lavarte los dientes y antes de comer o beber.",
  "metodo.tcm.lengua.mirar2": "Con luz natural siempre que puedas.",
  "metodo.tcm.lengua.mirar3": "Saca la lengua relajada y sin forzarla.",
  "metodo.tcm.lengua.mirar4": "Fíjate también en dónde aparece el cambio: cada zona habla de un órgano.",
  "metodo.tcm.lengua.mapa": "El mapa de la lengua",
  "metodo.tcm.lengua.mapaAlt": "Mapa de la lengua",
  "metodo.tcm.lengua.mapaPie": "El mapa de la lengua: cada zona se corresponde con unos órganos.",
  "metodo.tcm.lengua.mapaTexto":
    "No solo importa qué cambia, sino en qué parte de la lengua aparece: cada zona se relaciona con unos órganos.",
  /** Los tres grupos de cajitas que NO son una dimensión entera (mezclan
   *  variantes de dos capas para que las filas queden completas). */
  "metodo.tcm.lengua.grupoForma": "El cuerpo · la forma",
  "metodo.tcm.lengua.grupoMovimiento": "El movimiento",
  "metodo.tcm.lengua.grupoSuperficie": "La superficie · humedad y detalles",
  /** Marca de la variante de referencia (la lengua sana de cada capa). */
  "metodo.tcm.lengua.sana": "· sana",
  "metodo.tcm.lengua.aviso":
    "Material con fin formativo. La lectura de la lengua es una herramienta propia de la Medicina Tradicional China; no constituye un diagnóstico médico ni sustituye la valoración de un profesional sanitario cualificado.",

  // ── Medicina China · Lee tu lengua (paso 6) ─────────────────────────────
  "metodo.tcm.leer.intro":
    "Ahora que sabes leer una lengua, mira la tuya. Colócate frente a un espejo con buena luz natural, por la mañana y antes de comer o beber, y saca la lengua sin forzar.",
  "metodo.tcm.leer.rotulo": "Lee tu propia lengua",
  "metodo.tcm.leer.elige": "Elige lo que más se parezca a la tuya en cada apartado. No hay respuestas correctas.",
  "metodo.tcm.leer.hoy": "Tu lengua hoy",
  "metodo.tcm.leer.sano":
    "Tu lengua refleja un buen equilibrio: la Sangre nutre, el Qi circula y el Yin y el Yang se sostienen. Cuídalo con lo que ya sabes de tu recorrido y vuelve a observarte de vez en cuando: la lengua cambia contigo.",
  "metodo.tcm.leer.sugiere":
    "Esto es lo que tu lengua sugiere hoy y cómo puedes acompañar tu equilibrio. Cuantas más señales apuntan a un mismo patrón, más presente está.",
  "metodo.tcm.leer.comoEquilibrarlo": "Cómo equilibrarlo",
  /** Cuántos signos de la lengua apuntan a un mismo patrón. */
  "metodo.tcm.leer.senal": "señal",
  "metodo.tcm.leer.senales": "señales",
  "metodo.tcm.leer.vuelve":
    "Vuelve a mirar tu lengua dentro de unos días y compara: es tu forma de ver, poco a poco, cómo tus cuidados van reequilibrándote.",
  "metodo.tcm.leer.aviso":
    "La lectura de la lengua es una herramienta de autoconocimiento con fines educativos. No constituye un diagnóstico clínico ni sustituye la valoración de un profesional cualificado.",

  // ── Medicina China · Crea tus apuntes (paso 11) ─────────────────────────
  "metodo.tcm.apuntes.intro1":
    "Has recorrido la Tradición Oriental entera. Ahora decide qué te llevas: marca lo que quieras —tu valoración, la lectura de tu lengua, las cocinas, las leyes del Tao, las prácticas— y te lo montamos en un cuaderno para leer sin pantalla.",
  "metodo.tcm.apuntes.intro2":
    "Se prepara aquí mismo, en tu navegador. Puedes volver y montarlo otra vez cuantas veces quieras.",

  // ── Medicina China · capítulos de sus Ilustraciones ────────────────────
  // Diecisiete capítulos: los cuatro de teoría, los cinco elementos uno a uno,
  // lo que se rompe (enfermedades) y lo que se hace (Tao, cocina, Qigong).
  "metodo.tcmIlus.origen": "El Origen",
  "metodo.tcmIlus.yinYang": "El Yin Yang",
  "metodo.tcmIlus.elementos": "Los Cinco Elementos",
  "metodo.tcmIlus.alma": "El Alma Humana",
  "metodo.tcmIlus.wuXing": "El Wu Xing",
  "metodo.tcmIlus.madera": "La Madera",
  "metodo.tcmIlus.fuego": "El Fuego",
  "metodo.tcmIlus.tierra": "La Tierra",
  "metodo.tcmIlus.metal": "El Metal",
  "metodo.tcmIlus.agua": "El Agua",
  "metodo.tcmIlus.enfermedades": "Las Enfermedades",
  "metodo.tcmIlus.leyesTao": "Las Leyes del Tao",
  "metodo.tcmIlus.cocina": "Formas de Cocinar",
  "metodo.tcmIlus.qigongHistoria": "La Historia del Qigong",
  "metodo.tcmIlus.daoYin": "El Dao Yin",
  "metodo.tcmIlus.brocados": "Los Brocados",
  "metodo.tcmIlus.animales": "Los Cinco Animales",

  // ── Ayurveda · capítulos de sus Ilustraciones ──────────────────────────
  "metodo.ayurIlus.origen": "1. El Origen",
  "metodo.ayurIlus.elementos": "2. Los Elementos",
  "metodo.ayurIlus.doshas": "3. Los Doṣhas",

  // ── Ayurveda · nombres de paso (los botones que salen de un cómic) ──────
  "metodo.ayur.paso.descubrete": "Descúbrete",
  "metodo.ayur.paso.doshas": "Doṣhas",
  "metodo.ayur.paso.pranayama": "Prāṇāyāma",
  "metodo.ayur.paso.cuerpo": "Cuerpo",
  "metodo.ayur.paso.equilibrio": "Equilibrio",
  "metodo.ayur.paso.cuidarte": "Cuidarte",
  "metodo.ayur.paso.estilo": "Estilo de Vida",
  "metodo.ayur.paso.tuDia": "Tu día",
  "metodo.ayur.paso.tuMapa": "Tu Mapa",
  "metodo.ayur.paso.resultado": "Resultado",
  "metodo.ayur.paso.test": "Test",
  "metodo.ayur.paso.testDoshas": "Test de los Doṣhas",
  "metodo.ayur.paso.equilibra": "Equilibra",
  "metodo.ayur.paso.naturaleza": "Naturaleza",
  "metodo.ayur.elMapa": "El mapa de Ayurveda",
  "metodo.ayur.tuDosha": "Tu doṣha · {dosha}",
  "metodo.ayur.recorridoDosha": "El recorrido de un doṣha",
  "metodo.ayur.notaSubmapa":
    "Estas páginas son de cada doṣha. Entra en uno desde «Doṣhas» y se abren aquí.",
  "metodo.ayur.paso.alimentacion": "Alimentación",
  "metodo.ayur.paso.energias": "Energías",
  "metodo.ayur.paso.tresDoshas": "Los tres Doṣhas",
  "metodo.ayur.paso.cursos": "Cursos de Ayurveda",

  // ── Ayurveda · los chakras (el mapa y la página de cada uno) ────────────
  "metodo.ayur.paso.chakras": "Los chakras",
  "metodo.ayur.chakras.pie": "Tus siete puntos, de la raíz a la corona.",
  "metodo.ayur.chakras.todos": "Has recorrido los siete.",

  // ── Ayurveda · las páginas del doṣha (las seis comparten andamiaje) ─────
  /** Cabecera de cada página: «Doṣha: Vata». El nombre lo pinta la página con
   *  el color del doṣha, así que la clave solo trae el rótulo de delante. */
  "metodo.ayur.doshaRotulo": "Doṣha:",
  "metodo.ayur.preparando": "Estoy preparando esta sección",
  "metodo.ayur.escribela": "Escríbela aquí…",
  "metodo.ayur.escribelo": "Escríbelo aquí…",
  "metodo.ayur.guardaReflexion": "Guarda tu reflexión de arriba para continuar.",
  "metodo.ayur.guardaRespuesta": "Guarda tu respuesta de arriba para continuar.",
  /** Aviso del botón bloqueado (más corto: cabe en un tooltip). */
  "metodo.ayur.guardaReflexionCorto": "Guarda tu reflexión para continuar.",
  "metodo.ayur.guardaRespuestaCorto": "Guarda tu respuesta para continuar.",
  "metodo.ayur.bienvenido": "Bienvenido a tu naturaleza",
  "metodo.ayur.hasMarcado": "Has marcado",
  "metodo.ayur.tuDoshaPrincipal": "Tu Doṣha principal es",
  "metodo.ayur.resultadoSinTest": "No podemos darte tu resultado porque no has hecho el test.",
  "metodo.ayur.resultadoPie":
    "Esta es tu constitución según el test. En los siguientes pasos del Mapa iremos descubriendo qué significa para ti.",
  "metodo.ayur.tarjetasIntro":
    "Los tres Doṣhas viven en ti, pero unos predominan más que otros. Descúbrelos primero.",
  "metodo.ayur.predomina": "Predomina en ti",
  "metodo.ayur.mapaTitulo": "Este ha sido tu mapa",
  "metodo.ayur.mapaIntro":
    "A lo largo del camino te has ido escuchando. Estas son las palabras que te dejaste a ti mismo.",
  "metodo.ayur.descargarMapa": "Descargar mi mapa",
  /** Prāṇāyāma. */
  "metodo.ayur.practicado": "Practicado ✓",
  "metodo.ayur.empezar": "Empezar",
  "metodo.ayur.parar": "Parar",
  "metodo.ayur.repetir": "Repetir",
  "metodo.ayur.yaHicisteTest": "Ya hiciste el test",
  "metodo.ayur.verMiResultado": "Ver mi resultado →",
  "metodo.ayur.repetirTest": "Repetir el test",
  // Solo mientras se repite el test: cancela y conserva el resultado anterior.
  "metodo.ayur.cancelarRepetir": "Cancelar y conservar mi resultado",
  "metodo.ayur.cuidado": "Cuidado: ",
  "metodo.ayur.sigueElCirculo":
    "Sigue el círculo: crece cuando entra el aire y se encoge cuando sale. Si te agobia, para.",
  "metodo.ayur.pararEsPracticar": "Parar también es practicar.",

  // ── Ayurveda · «Crea tu día equilibrado» ───────────────────────────────
  "metodo.ayurDia.titulo": "Crea tu día equilibrado",
  "metodo.ayurDia.intro":
    "Diseña tu propio día, a tu manera. Añade los momentos que quieras —cuándo te levantas, cuándo respiras, tus comidas, tu descanso— con la hora que mejor encaje en tu Vida. Cada momento te llega con recomendaciones para tu Doṣha, pero el día lo escribes tú.",
  "metodo.ayurDia.tuDia": "Tu día",
  "metodo.ayurDia.verEjemplo": "Ver ejemplo",
  "metodo.ayurDia.anadirMomento": "Añadir momento",
  "metodo.ayurDia.enBlanco":
    "Tu día está en blanco. Pulsa «Añadir momento» y empieza a construir la rutina que de verdad encaja contigo.",
  "metodo.ayurDia.verDiaEjemplo": "Ver un día de ejemplo",
  "metodo.ayurDia.noPerfecto":
    "Tu día no tiene que ser perfecto. Basta con que, poco a poco, se parezca un poco más a lo que tu cuerpo necesita.",
  "metodo.ayurDia.guardaParaSeguir": "Guarda tu día para continuar.",
  "metodo.ayurDia.esComida": "¿Es una comida?",
  "metodo.ayurDia.alimentosEquilibran": "Alimentos que te equilibran",
  // {dosha} = Vata / Pitta / Kapha (el nombre no se traduce).
  "metodo.ayurDia.recomendacionesPara": "Recomendaciones para {dosha}",
  "metodo.ayurDia.pulsaPuntoPartida":
    "Pulsa una para usarla como punto de partida. Puedes cambiarla a tu gusto.",
  "metodo.ayurDia.diaEjemplo": "Un día de ejemplo",
  "metodo.ayurDia.soloInspirarte": "Solo para inspirarte. Tu día lo escribes tú, a tu manera.",
  "metodo.ayurDia.crearElMio": "Crear el mío",
  "metodo.ayurDia.editar": "Editar",
  "metodo.ayurDia.quitar": "Quitar",
  "metodo.ayurDia.queHaras": "¿Qué harás en este momento?",

  // ── Cábala · mapa evolutivo ────────────────────────────────────────────
  "metodo.cabala.diagIntro":
    "Las sefirot son estados; los senderos, transiciones. El crecimiento no ocurre en una capacidad aislada, sino en el paso de una a la siguiente. Este mapa busca qué transición evolutiva está bloqueada.",
  "metodo.cabala.faltanRespuestas": "Aún faltan respuestas",
  "metodo.cabala.faltanRespuestasTexto":
    "Completa la «Escala de equilibrio» de al menos dos dimensiones consecutivas para empezar a ver tus transiciones. Cuantas más completes, más preciso será tu mapa.",
  "metodo.cabala.pasoPrioritario": "Tu paso evolutivo prioritario",
  "metodo.cabala.siguientePaso": "Tu siguiente paso",
  "metodo.cabala.transicionesFluyen": "Tus transiciones fluyen",
  "metodo.cabala.transicionesFluyenTexto":
    "En las dimensiones que has respondido no aparece un bloqueo claro entre una capacidad y la siguiente. Sigue completando el resto para afinar el mapa.",
  "metodo.cabala.otrasTransiciones": "Otras transiciones a observar",
  "metodo.cabala.tusCapacidades": "Tus capacidades",
  "metodo.cabala.numeroDice": "El número dice",
  "metodo.cabala.cuanto": "cuánto",
  "metodo.cabala.tienesDesarrollada": "tienes desarrollada la capacidad. La palabra dice",
  "metodo.cabala.haciaDonde": "hacia dónde",
  "metodo.cabala.seDesequilibra":
    "se desequilibra — no es una nota, y ninguna de las tres es peor que otra:",
  "metodo.cabala.sinResponder": "sin responder",
  "metodo.cabala.mapaEvolutivo": "Mapa Evolutivo",
  "metodo.cabala.desarrolladas": "Capacidades desarrolladas",
  "metodo.cabala.porFortalecer": "Capacidades por fortalecer",
  "metodo.cabala.falta": "esa energía te falta. El trabajo es construirla.",
  "metodo.cabala.equilibrio": "la usas de forma proporcionada a lo que pide cada situación.",
  "metodo.cabala.exceso":
    "la tienes de sobra y empieza a volverse en tu contra (rigidez, autoexigencia, no saber parar). El trabajo es soltar, no añadir.",

  // ── Cábala · capítulos de sus Ilustraciones ────────────────────────────
  "metodo.cabalaIlus.origen": "El Origen",
  "metodo.cabalaIlus.historia": "La historia",
  "metodo.cabalaIlus.sefirot": "Las 10 Sefirot",
  "metodo.cabalaIlus.senderos": "Los 22 Senderos",

  // ── Cábala · el relato de cada transición del Mapa Evolutivo ───────────
  // Cuando la transición NO es un bloqueo, el texto se arma con el nombre de las
  // dos sefirot y su tema. El relato de los bloqueos es contenido y vive en
  // cabalaDiagnostico(.en).ts.
  "metodo.cabala.diag.sinBase":
    "Todavía no hay base suficiente en {from}. Antes de trabajar este sendero conviene desarrollar primero {from} ({eFrom}).",
  "metodo.cabala.diag.invertida":
    "Has desarrollado más {eTo} ({to}) que {eFrom} ({from}). Conviene reforzar la base de {from} para que {to} tenga una dirección más sólida.",
  "metodo.cabala.diag.fluida":
    "Conviertes con fluidez {eFrom} en {eTo}. Esta transición fluye bien.",
  "metodo.cabala.diag.repasar": "Repasar {sefira}",
  "metodo.cabala.diag.trabajar": "Trabajar {sefira}",
  "metodo.cabala.diag.ningunaDestaca": "Ninguna destaca todavía.",
  "metodo.cabala.diag.ningunaBaja": "Ninguna especialmente baja.",

  // ── Cábala · nombres de paso (índice y botones «anterior/siguiente») ────
  // Un paso se escribe UNA vez: el mismo nombre sirve para el índice, para el
  // botón que lleva a él («Nombre →») y para el que vuelve («← Nombre») desde
  // la página vecina. Los títulos del índice salen de aquí, así que `cabalaIndice`
  // es una función (ver la nota en cabalaRecorrido.ts).
  "metodo.cabala.paso.intro": "Introducción",
  "metodo.cabala.paso.arbol": "El Árbol de la Vida",
  "metodo.cabala.paso.arbolCorto": "El Árbol",
  "metodo.cabala.paso.diagnostico": "Valoración",
  "metodo.cabala.paso.senderos": "Los Senderos",
  "metodo.cabala.paso.senderos22": "Los 22 Senderos",
  "metodo.cabala.paso.senderosDiag": "Valoración de los Senderos",
  "metodo.cabala.paso.senderosDiagCorto": "Senderos",
  "metodo.cabala.paso.final": "Valoración final",
  "metodo.cabala.paso.cursos": "Cursos",
  "metodo.cabala.paso.dias": "10 días con tus dimensiones",
  "metodo.cabala.paso.diasCorto": "10 días",

  // ── Cábala · El Árbol de la Vida (paso 2) ──────────────────────────────
  "metodo.cabala.arbolDesbloquea":
    "Descubre la ilustración de todas las sefirot para desbloquear el recorrido",

  // ── Cábala · la página de cada sefirá ──────────────────────────────────
  // Solo los rótulos: el contenido de cada dimensión (su intro, sus listas, su
  // clave de desarrollo) vive en cabalaSefirot(.en).ts.
  "metodo.cabala.sefira.escala": "Escala de equilibrio",
  "metodo.cabala.sefira.puntua": "Puntúa cada frase del **1** (nunca) al **10** (siempre).",
  "metodo.cabala.sefira.equilibrado": "Equilibrado",
  "metodo.cabala.sefira.desequilibrado": "Desequilibrado",
  "metodo.cabala.sefira.autoevaluacion": "Autoevaluación (1–10)",
  "metodo.cabala.sefira.autoevalCorto": "Autoevaluación",
  "metodo.cabala.sefira.clave": "Clave de desarrollo",
  "metodo.cabala.sefira.contenidoPronto": "Contenido próximamente.",
  "metodo.cabala.sefira.noGuardado":
    "No se ha podido guardar. Revisa tu conexión y vuelve a intentarlo.",
  "metodo.cabala.sefira.teQueda": "Para seguir te queda por completar {falta}.",
  "metodo.cabala.sefira.faltaAutoeval": "la autoevaluación",
  "metodo.cabala.sefira.faltaEscala": "la escala de equilibrio",
  "metodo.cabala.sefira.faltaOtra":
    "Para ver tu Valoración falta el contenido de alguna otra sefirá.",
  "metodo.cabala.sefira.completaDimension":
    "Completa todo lo que se pide en esta dimensión para continuar",
  "metodo.cabala.sefira.rellenaTodas":
    "Rellena el contenido de todas las sefirot para ver tu Valoración",

  // ── Cábala · Los 22 Senderos (el Árbol en modo senderos) ───────────────
  "metodo.cabala.senderos.intro":
    "Si las sefirot son estados, los senderos son el movimiento entre ellos. Toca cualquiera de los 22 caminos para ver su ilustración. Cuando los hayas descubierto todos, se desbloqueará el recorrido.",
  "metodo.cabala.senderos.recorrer": "Recorrer",
  "metodo.cabala.senderos.desbloquea":
    "Descubre la ilustración de los 22 senderos para recorrerlos uno a uno",
  "metodo.cabala.senderos.comenzarPor": "Comenzar por {letra}",
  "metodo.cabala.senderos.descubreTodos": "Descubre los 22 senderos para empezar",

  // ── Cábala · la página de cada sendero ─────────────────────────────────
  // Rótulos de la plantilla. El contenido de los 22 (significado, test, bandas)
  // vive en cabalaSenderos(.en).ts.
  "metodo.cabala.sendero.sendero": "Sendero {letra}",
  "metodo.cabala.sendero.significado": "Significado tradicional",
  "metodo.cabala.sendero.psicologica": "Traducción psicológica",
  "metodo.cabala.sendero.queUne": "¿Qué une este sendero?",
  "metodo.cabala.sendero.test": "Test",
  "metodo.cabala.sendero.interpretacion": "Interpretación",
  "metodo.cabala.sendero.tuPuntuacion": "Tu puntuación: {total}",
  "metodo.cabala.sendero.responde5": "Responde las 5 preguntas para ver tu interpretación.",
  "metodo.cabala.sendero.senales": "Señales de desequilibrio",
  "metodo.cabala.sendero.observaSi": "Durante esta semana observa si…",
  "metodo.cabala.sendero.umbral": "Has cruzado este umbral cuando…",
  "metodo.cabala.sendero.siguiente": "Siguiente sendero",
  "metodo.cabala.sendero.verDiagnostico": "Ver valoración",
  "metodo.cabala.sendero.respuestaN": "Respuesta pregunta {n} (1 a 5)",
  "metodo.cabala.sendero.completaEste":
    "Completa el test de este sendero para pasar a la siguiente letra",
  "metodo.cabala.sendero.completaLos22":
    "Completa el test de los 22 senderos para ver tu Valoración",

  // ── Cábala · Valoración de los Senderos ────────────────────────────────
  "metodo.cabala.senderosDiag.intro":
    "Cada sendero es una transición entre dos capacidades. Aquí se reúne el resultado de tus 22 tests para mostrar qué caminos fluyen y cuáles piden más trabajo.",
  "metodo.cabala.senderosDiag.completados": "{n}/{total} senderos completados",
  "metodo.cabala.senderosDiag.faltan": "Aún faltan senderos por recorrer",
  "metodo.cabala.senderosDiag.faltanTexto":
    "Completa el test de los 22 senderos para recibir tu valoración final. Cada respuesta se guarda automáticamente; puedes continuar cuando quieras.",
  "metodo.cabala.senderosDiag.prioritarios": "Tus senderos prioritarios",
  "metodo.cabala.senderosDiag.fluyen": "Tus transiciones fluyen",
  "metodo.cabala.senderosDiag.fluyenTexto":
    "No aparece ningún sendero con una resistencia marcada. Sigue observándote: el equilibrio se sostiene practicándolo.",
  "metodo.cabala.senderosDiag.los22": "Los 22 senderos",

  // ── Cábala · Valoración final ──────────────────────────────────────────
  "metodo.cabala.final.intro":
    "Aquí se reúne todo tu recorrido: tus dimensiones (las sefirot) y tus transiciones (los senderos). Puedes descargarlo para guardarlo y volver a él cuando quieras.",
  "metodo.cabala.final.descargar": "Descargar mi valoración",
  "metodo.cabala.final.preparando": "Preparando tu PDF…",
  "metodo.cabala.final.tusDimensiones": "Tus dimensiones",
  "metodo.cabala.final.tusSenderos": "Tus senderos",

  // ── Cábala · 10 días con tus dimensiones ───────────────────────────────
  "metodo.cabala.dias.intro":
    "Diez días, una dimensión cada día. Dedica la jornada a observar y practicar la sefirá que toca, apoyándote en su ejercicio. No se trata de hacerlo perfecto, sino de habitar cada energía un día entero.",
  "metodo.cabala.dias.omerTitulo": "Una tradición: la Cuenta del Omer (Sefirat HaOmer)",
  /** Las **negritas** se pintan en cursiva aquí: es el nombre de la práctica. */
  "metodo.cabala.dias.omerTexto":
    "En la Cábala existe una práctica milenaria en la que, día a día, uno se centra en un atributo concreto del alma: la **Cuenta del Omer** (Sefirat HaOmer). Dura 49 días (siete semanas por siete sefirot) y cada jornada trabaja una combinación —por ejemplo, «Gevurah dentro de Chesed»—. Este trabajo de 10 días es una adaptación más breve: una sefirá por día, para que empieces a reconocer cada energía en tu Vida cotidiana.",
  "metodo.cabala.dias.dia": "Día {n}",
  "metodo.cabala.dias.reflexiona": "Reflexiona a lo largo del día",
  "metodo.cabala.dias.cierre":
    "“Al décimo día, el Árbol ya no está fuera de ti: lo reconoces en tu forma de vivir.”",

  // ── Psicología · Línea de Vida ─────────────────────────────────────────
  "metodo.psico.lineaEnhorabuena": "Has reconstruido tu Vida entera. Enhorabuena por no abandonarte.",
  "metodo.psico.buscaFotos": "Se recomienda buscar fotos de todas las edades de tu Vida.",
  "metodo.psico.miLinea": "Mi línea de tiempo",
  "metodo.psico.antesDeContinuar": "Antes de continuar",
  "metodo.psico.cuantoMasCompletes":
    "Cuanto más completes tu línea de Vida, más fácil será el proceso después.",
  "metodo.psico.rellenaEntera": "Rellénala entera, o todo lo que puedas.",
  "metodo.psico.siRemueve":
    "Si te resulta muy difícil, no tienes que hacerlo solo: puedes pedir una llamada y lo hacemos juntos.",
  "metodo.psico.seguirRellenando": "Seguir rellenando",
  "metodo.psico.pedirLlamada": "Pedir una llamada",
  "metodo.psico.continuarIgual": "Continuar de todas formas →",
  "metodo.psico.antesDeNacer": "Antes de nacer",
  "metodo.psico.empiezaAntes": "Tu historia empieza mucho antes de nacer.",
  "metodo.psico.guardarCerrar": "Guardar y cerrar",
  "metodo.psico.lineaDeVida": "Línea de Vida",
  "metodo.psico.recorreLinea":
    "Recorre tu línea de Vida conmigo. Agenda una llamada · horario peninsular España",
  "metodo.psico.quitar": "Quitar",

  // ── Psicología · regulación ────────────────────────────────────────────
  "metodo.psico.bilateral": "Estimulación bilateral · usa auriculares",
  "metodo.psico.audioPronto": "El audio estará disponible muy pronto. Puedes escribir igualmente.",
  "metodo.psico.juntaFragmentos":
    "Junta los fragmentos de tus recuerdos. Pon en palabras tu dolor para darle sentido y empezar a integrarlo.",
  "metodo.psico.anadir": "+ Añadir",
  "metodo.psico.hacerCierre": "Hacer el cierre",
  "metodo.psico.estoyMejor": "Estoy mejor",
  "metodo.psico.narra": "Narra",
  "metodo.psico.desdeElPrincipio": "Volver a poner desde el principio",
  "metodo.psico.progresoAudio": "Progreso del audio",
  "metodo.psico.volumen": "Volumen",
  "metodo.psico.quitarFragmento": "Quitar este fragmento",

  // ── Psicología · nombres de los pasos ──────────────────────────────────
  // Los pinta la cabecera de cada página, el índice y los botones que llevan
  // de un paso al de al lado: una sola clave para los tres sitios.
  "metodo.psico.paso.vuelveATi": "Vuelve a ti",
  "metodo.psico.paso.problemas": "Problemas",
  "metodo.psico.paso.resultadoAce": "Resultado ACE",
  "metodo.psico.paso.cursosCorto": "Cursos",
  "metodo.psico.paso.ace": "ACE",
  "metodo.psico.paso.aceResultado": "Tu resultado",
  "metodo.psico.paso.des": "Desconexión",
  "metodo.psico.paso.desResultado": "Tu desconexión",
  "metodo.psico.paso.cerebro": "Tu cerebro",

  // ── Paso 7 · El trauma en tu cerebro ──
  "metodo.psico.cerebroIntro": "Cómo se guardó lo que viviste: el cerebro en trauma.",
  "metodo.psico.cerebroToca": "Toca cada zona para leer qué hace, qué le pasó y qué la cambia.",
  "metodo.psico.cerebroParaQue": "Para qué sirve",
  "metodo.psico.cerebroQueLeHizo": "Qué le hizo lo que viviste",
  "metodo.psico.cerebroComoSeNota": "Cómo se nota hoy",
  "metodo.psico.cerebroLoQueLaCambia": "Lo que la cambia",
  "metodo.psico.paso.familia": "Tu familia",
  "metodo.psico.paso.genograma": "Genograma",
  "metodo.psico.paso.huellas": "Huellas",
  "metodo.psico.paso.nudos": "Nudos",
  "metodo.psico.paso.necesidades": "Necesidades",
  "metodo.psico.paso.heridas": "Heridas",
  "metodo.psico.paso.tusHeridas": "Tus heridas",
  "metodo.psico.paso.relacion": "Relación",
  "metodo.psico.paso.recuerdate": "Recuérdate",
  "metodo.psico.paso.dones": "Dones",
  "metodo.psico.paso.miedos": "Miedos",
  "metodo.psico.paso.atrevete": "Atrévete",
  "metodo.psico.paso.integracion": "Integración",
  "metodo.psico.paso.compromiso": "Compromiso",
  "metodo.psico.paso.carta": "Carta",
  "metodo.psico.paso.sintesis": "Síntesis",
  "metodo.psico.paso.emociones": "Emociones",
  "metodo.psico.paso.cursos": "Cursos para profundizar",

  // ── Psicología · la rueda de las emociones (paso 25) ───────────────────
  // Página de consulta: no guarda nada, se toca una palabra y se lee.
  "metodo.psico.emocionesIntro":
    "Vuelve aquí para poner palabras a tus emociones. Casi nunca es solo «estoy mal»: hay una palabra exacta, y encontrarla ya alivia.",
  "metodo.psico.ruedaMensajeras": "Las emociones son mensajeras",
  "metodo.psico.ruedaMensajerasTexto":
    "Ninguna viene a fastidiarte: todas traen un recado sobre lo que necesitas. La ira avisa de un límite que alguien ha pasado; el miedo, de algo que puedes perder; la tristeza, de algo que se ha ido; la alegría, de que estás en el buen camino. Cuando escuchas el mensaje, la emoción deja de tener que gritar.",
  "metodo.psico.ruedaTitulo": "La rueda de las emociones · Pulsa para conocerlas",
  "metodo.psico.ruedaToca":
    "",
  "metodo.psico.ruedaDesliza": "Desliza la rueda para verla entera.",
  "metodo.psico.ruedaPalabras": "palabras para lo que sientes",
  "metodo.psico.emocionBasica": "Emoción básica",
  "metodo.psico.seDefinePor": "Esta emoción se define por:",
  "metodo.psico.ruedaCerrar": "Ya la reconozco",

  // ── Psicología · test ACE ──────────────────────────────────────────────
  "metodo.psico.guardando": "Guardando…",
  "metodo.psico.testTerminado": "Has terminado el test.",
  "metodo.psico.testTerminadoPie":
    "Vamos a ver qué significa tu resultado y cómo estas experiencias influyen en ti hoy.",
  "metodo.psico.verMiResultado": "Ver mi resultado →",
  "metodo.psico.queSignificaAce": "¿Qué significa tu resultado ACE?",
  "metodo.psico.tuPuntuacionAce": "Tu puntuación ACE",
  "metodo.psico.aceRiesgo":
    "Cuantas más experiencias adversas, mayor es el riesgo de enfermedades físicas, alteraciones mentales y dificultades para las relaciones.",
  "metodo.psico.continuarLinea": "Continuar a Línea de Vida →",

  // ── Psicología · test DES-II (desconexión) ─────────────────────────────
  // El «Has terminado el test.» es el mismo del ACE (metodo.psico.testTerminado).
  "metodo.psico.desTerminadoPie":
    "Antes de descubrir tu resultado, déjame contarte por qué quizá aprendiste a desconectarte de ti.",
  "metodo.psico.queSignificaDes": "¿Qué significa tu resultado?",
  "metodo.psico.tuPuntuacionDes": "Tu puntuación DES-II",
  "metodo.psico.desMedia": "media de las 28 respuestas, de 0 a 100",
  "metodo.psico.desTresCaras": "Las tres caras de tu desconexión",
  "metodo.psico.desTresCarasPie":
    "Una misma puntuación no significa lo mismo según de dónde venga: irte con la mente es lo más común y lo más inofensivo; las lagunas de memoria y el estar fuera de ti piden más cuidado.",
  "metodo.psico.desSinEtiqueta":
    "Esto no es un diagnóstico ni una etiqueta: es información sobre cómo aprendiste a protegerte.",
  "metodo.psico.desNoSola":
    "Con una puntuación así, este mapa no deberías recorrerlo en solitario.",
  "metodo.psico.responderTodas": "Responde las 28 preguntas para ver tu resultado.",

  // ── Psicología · la carta a tu yo del futuro ───────────────────────────
  "metodo.psico.cartaIntro":
    "Escríbete una carta para el próximo momento difícil. No para juzgarte: para recordar el camino que ya conoces.",
  "metodo.psico.cartaTitular": "Cuando vuelvas a bloquearte, recuerda...",
  "metodo.psico.cartaGracias": "Gracias por no abandonarte.",
  "metodo.psico.cartaPlaceholder":
    "Yo del futuro, cuando vuelvas a sentirte bloqueado, recuerda…",

  // ── Psicología · compromiso ────────────────────────────────────────────
  "metodo.psico.compromisoIntro":
    "Ya entiendes tu historia. Toma conciencia de lo que no pudieron darte y comprométete a tratarte con un poco más de cariño cada día.",
  "metodo.psico.compromisoFalta": "Lo que más eché en falta fue…",
  "metodo.psico.compromisoHoy": "Hoy puedo empezar a dármelo…",

  // ── Psicología · cursos ────────────────────────────────────────────────
  "metodo.psico.cursosIntro":
    "Si quieres profundizar en la psicología humana, estos cursos te acompañarán paso a paso.",

  // ── Psicología · Recuérdate y Dones ────────────────────────────────────
  "metodo.psico.sinIdeas": "Sin ideas",
  "metodo.psico.escribeLoPrimero": "Escribe lo primero que te venga, sin pensarlo mucho…",
  "metodo.psico.loQueRecordaste": "Lo que recordaste de ti",
  "metodo.psico.tocaParaUnir": "Toca lo que quieras unir al don activo.",
  "metodo.psico.sinRecuerdate": "Aún no has respondido las preguntas de «Recuérdate».",
  "metodo.psico.irARecuerdate": "Ir a Recuérdate →",
  "metodo.psico.donesVacio":
    "Pulsa «Añadir don», ponle nombre y toca las cartas de «Tus arquetipos» para unirlas.",
  "metodo.psico.anadirDon": "+ Añadir don",
  "metodo.psico.tusArquetipos": "Tus arquetipos",
  "metodo.psico.tusDones": "Tus dones",
  "metodo.psico.nombraTuDon": "Nombra tu don…",
  "metodo.psico.borrarDon": "Borrar don",
  /** El espejo funciona como Heridas: se reúne UN don y se guarda abajo. */
  "metodo.psico.donEnCurso": "Tu don en curso",
  "metodo.psico.tocaParaReunirDon": "Toca recuerdos y arquetipos para reunir un don.",
  "metodo.psico.heTerminadoDon": "He terminado este don",
  "metodo.psico.ponleNombreDon": "Ponle nombre a tu don",
  "metodo.psico.guardarDon": "Guardar don",
  "metodo.psico.donSinNombre": "Don sin nombre",
  /** El listado «Tus dones» (página propia, tras el espejo). */
  "metodo.psico.sinDonesLista": "Todavía no has guardado ningún don.",
  "metodo.psico.crearMisDones": "← Crear mis dones",

  // ── Psicología · familia y genograma ───────────────────────────────────
  "metodo.psico.tocaParaCambiarla": "· toca una elegida para cambiarla",
  "metodo.psico.genogramaIntro":
    "Toca un «+» junto a tu foto para colocar a alguien: arriba tus padres y abuelos, a los lados tus hermanos o tu pareja.",
  "metodo.psico.quitarDelMapa": "¿Quitarla del mapa?",
  "metodo.psico.siQuitar": "Sí, quitar",
  "metodo.psico.no": "No",
  "metodo.psico.hecho": "Hecho ✓",
  "metodo.psico.rellenar": "Rellenar",
  "metodo.psico.familiaQuienEs": "¿Quién es?",
  "metodo.psico.familiaEditar": "Editar",
  "metodo.psico.familiaListo": "Listo",
  "metodo.psico.suNombre": "Su nombre…",
  "metodo.psico.parentesco": "Parentesco (madre, abuelo…)",

  // ── Psicología · huellas, nudos y heridas ──────────────────────────────
  "metodo.psico.sinHeridas": "Todavía no has guardado ninguna herida.",
  "metodo.psico.crearMisHeridas": "← Crear mis heridas",
  "metodo.psico.huellasIntro": "Recorre tu historia. Marca con ◈ los recuerdos que dejaron huella en ti.",
  "metodo.psico.sinRecuerdos":
    "Todavía no has escrito recuerdos en tu línea de Vida. Vuelve atrás y visita los años que quieras recordar.",
  "metodo.psico.sinRecuerdosAnio": "Sin recuerdos escritos este año.",
  "metodo.psico.marcarHuella": "Marcar que dejó huella",
  "metodo.psico.heridasIntro":
    "Una experiencia que deja **Huella** puede dejar una necesidad emocional sin cubrir. Para dar sentido a ese dolor y evitar que vuelva a repetirse, la mente crea un **Nudo**: una creencia protectora que, aunque nace para ayudarnos, acaba limitando nuestra forma de vivir. La unión de la experiencia, la necesidad no cubierta y ese nudo constituye una **Herida** emocional.",
  "metodo.psico.heridaEnCurso": "Tu herida en curso",
  "metodo.psico.tocaParaReunir": "Toca huellas, nudos y necesidades para reunir una herida.",
  "metodo.psico.heTerminadoHerida": "He terminado esta herida",
  "metodo.psico.ponleNombreHerida": "Ponle nombre a tu herida",
  "metodo.psico.seguirEligiendo": "Seguir eligiendo",
  "metodo.psico.guardarHerida": "Guardar herida",
  "metodo.psico.ejHerida": "Ej.: La herida del abandono…",

  // ── Psicología · relación e integración ────────────────────────────────
  "metodo.psico.relacionIntro":
    "Tus arquetipos muestran dónde y cómo fuiste herido. Relaciona tus Heridas con tus Arquetipos, ponles nombre y deja de cargar con ellas en silencio.",
  "metodo.psico.relacionVacio": "Pulsa «Añadir relación» y empieza a reunir heridas y arquetipos.",
  "metodo.psico.anadirRelacion": "+ Añadir relación",
  "metodo.psico.sinHeridasAun": "Aún no has creado tus heridas.",
  "metodo.psico.tusRelaciones": "Tus relaciones",
  "metodo.psico.tituloRelacion": "Título de la relación…",
  "metodo.psico.borrarRelacion": "Borrar relación",
  "metodo.psico.queRelacion": "¿Qué relación encuentras? Escribe lo que tú ves…",
  /** «Relación» funciona como Heridas: se reúne UNA relación y se guarda abajo. */
  "metodo.psico.relacionEnCurso": "Tu relación en curso",
  "metodo.psico.tocaParaReunirRelacion": "Toca heridas y arquetipos para reunir una relación.",
  "metodo.psico.heTerminadoRelacion": "He terminado esta relación",
  "metodo.psico.ponleNombreRelacion": "Ponle nombre a tu relación",
  "metodo.psico.guardarRelacion": "Guardar relación",
  /** El listado «Tus relaciones» (página propia, tras Relación). */
  "metodo.psico.sinRelacionesLista": "Todavía no has guardado ninguna relación.",
  "metodo.psico.crearMisRelaciones": "← Crear mis relaciones",
  "metodo.psico.integracionIntro":
    "Nada de lo que has vivido puede cambiarse. Pero sí puedes cambiar la relación con la que guardas esa experiencia.",
  "metodo.psico.sinRelaciones":
    "Aún no has compuesto tus relaciones. Vuelve a la página «Relación» para reunirlas y aquí les darás un sentido.",
  "metodo.psico.irARelacion": "Ir a Relación →",
  "metodo.psico.enhorabuenaLlegar": "Enhorabuena por haber llegado hasta aquí.",
  "metodo.psico.eresValiente": "Eres muy valiente.",
  "metodo.psico.continuar": "Continuar →",
  "metodo.psico.tuRelacion": "Tu relación",
  "metodo.psico.anterior": "‹ Anterior",

  // ── Psicología · miedos y nudos (las dos listas se escriben igual) ─────
  "metodo.psico.anadirCorto": "Añadir",
  "metodo.psico.siTeSirven": "Si te sirven de inspiración",
  "metodo.psico.todosLosEjemplos": "Ya has añadido todos los ejemplos ✓",
  "metodo.psico.aquiMiedos": "Aquí aparecerán los miedos que vayas escribiendo.",
  "metodo.psico.escribeMiedo": "Escribe un miedo y pulsa Añadir…",
  "metodo.psico.aquiNudos": "Aquí aparecerán los nudos que vayas seleccionando.",
  "metodo.psico.escribeNudo": "Escribe un nudo y pulsa Añadir…",
  "metodo.psico.sinMiedos": "Aún no has nombrado tus miedos. Vuelve a la página anterior para escribirlos.",
  "metodo.psico.irAMiedos": "Ir a Miedos →",

  // ── Psicología · necesidades ───────────────────────────────────────────
  "metodo.psico.bloqueada": "Bloqueada",
  "metodo.psico.necesidadDelNino": "Necesidad del niño",
  "metodo.psico.comoLoViviste": "¿Cómo lo viviste tú?",
  "metodo.psico.respondeAnterior": "Responde la necesidad anterior para desbloquearla.",

  // ── Psicología · síntesis ──────────────────────────────────────────────
  /** Las 4 preguntas de integración por relación (se ven en Integración y en Síntesis). */
  "metodo.psico.integra.proteger": "Qué intentaba proteger",
  "metodo.psico.integra.coste": "Qué me cuesta mantenerlo",
  "metodo.psico.integra.verdadSana": "La verdad más sana que quiero practicar",
  "metodo.psico.integra.recordatorio": "Lo que quiero recordar",
  "metodo.psico.deDiez": "DE 10",
  "metodo.psico.paraCuandoVuelva": "Para cuando vuelva a sentirme bloqueado:",
  "metodo.psico.sintesisIntro":
    "Aquí está todo tu mapa, de principio a fin. Desde el problema con el que llegaste hasta la carta que te escribiste. Léelo entero: esto eres tú.",
  "metodo.psico.sintesisVacia":
    "Aún no hay nada que sintetizar. A medida que recorras el camino, aquí aparecerá todo lo que escribas.",
  "metodo.psico.llevateMapa": "Llévate todo tu mapa",
  "metodo.psico.llevateLinea": "Llévate tu línea de Vida",
  "metodo.psico.descargaCuaderno":
    "Descárgalo en un cuaderno en PDF, cuidado y bonito, para releerlo siempre que lo necesites.",
  "metodo.psico.volverArriba": "Volver arriba",
  "metodo.psico.leer": "Leer",

  // ── Psicología · «te falta algo» ───────────────────────────────────────
  // Un paso no se abre hasta que el anterior está hecho: esto es lo que dice
  // el botón bloqueado al pasar por encima.
  "metodo.psico.faltaProblema": "Escribe primero tu problema para continuar",
  "metodo.psico.sinRellenar": "No lo rellenaste; puedes volver a su respectiva página y rellenarlo cuando quieras.",
  "metodo.psico.faltaAce": "Responde las 10 preguntas para ver tu resultado.",
  "metodo.psico.faltaAnio": "Rellena al menos un año (o márcalo sin recuerdos) para continuar",
  "metodo.psico.faltaAnioCorto": "Rellena al menos un año",
  "metodo.psico.faltaFamiliaVacia":
    "Coloca a tu familia con los «+» y elige el personaje o animal de cada uno.",
  "metodo.psico.faltaFamiliaSimbolo": "Elige el personaje o animal de al menos una persona para continuar.",
  "metodo.psico.faltaPersona": "Añade al menos a una persona de tu familia para continuar.",
  "metodo.psico.faltaHuella": "Marca con ◈ al menos un recuerdo que dejó huella para continuar.",
  "metodo.psico.faltaNudo": "Elige o escribe al menos un nudo para continuar.",
  "metodo.psico.faltaNecesidades": "Responde todas las necesidades para continuar a Heridas.",
  "metodo.psico.faltaHerida": "Crea al menos una herida para continuar.",
  "metodo.psico.faltaRelacion": "Crea al menos una relación para continuar.",
  "metodo.psico.faltaDones": "Responde o marca «Sin ideas» las 15 preguntas para descubrir tus dones.",
  "metodo.psico.faltaDon": "Escribe al menos un don para continuar.",
  "metodo.psico.faltaMiedo": "Escribe o elige al menos un miedo para continuar.",
  "metodo.psico.faltaMiedosPreguntas": "Responde todas las preguntas de cada miedo para continuar.",
  "metodo.psico.faltaMapa": "Rellena al menos una relación para continuar.",
  "metodo.psico.faltaCompromiso": "Responde las dos preguntas del compromiso para continuar.",
  "metodo.psico.faltaCarta": "Escribe tu carta para continuar.",

  /** El título del popup de la llamada en todas las páginas de psicología. */
  "metodo.psico.reservaLlamada": "Reserva tu llamada de psicología",

  // ── Psicología · el cuaderno año a año ─────────────────────────────────
  "metodo.psico.tramoAntesDeNacer": "Antes de nacer – {fin} años",
  "metodo.psico.tramoAnios": "Años {desde} – {hasta}",
  "metodo.psico.tuEdad": "Tu edad",
  "metodo.psico.edadOAnio": "Tu edad o tu año de nacimiento",
  "metodo.psico.anadeOtro": "Añade otro…",
  "metodo.psico.escribeYEnter": "Escribe y pulsa Enter…",
  "metodo.psico.sinRecuerdosBoton": "Sin recuerdos",
  "metodo.psico.sinRecuerdosMarcado": "✓ Sin recuerdos",
  "metodo.psico.guardadoOk": "Guardado ✓",
  "metodo.psico.escribeAqui": "Escribe aquí…",
  "metodo.psico.escribeLoQueQuieras": "Escribe lo que quieras…",
  "metodo.psico.preguntaN": "Pregunta {n}",
  "metodo.psico.siguiente": "Siguiente ›",
  "metodo.psico.siguienteFlecha": "Siguiente →",
  "metodo.psico.familiaAyuda":
    "Toca a cualquiera de los tuyos para elegir el personaje o el animal que se le parece.",

  // ── Psicología · huellas ───────────────────────────────────────────────
  "metodo.psico.anioN": "Año {n}",
  "metodo.psico.huellasSeGuardan": "Tus huellas se guardan solas.",
  "metodo.psico.dejoHuella": "Dejó huella (pulsa para quitar)",

  // ── Psicología · las tres columnas con las que se forma una herida ─────
  "metodo.psico.tusHuellas": "Tus huellas",
  "metodo.psico.tusHuellasApoyo": "Las experiencias que marcaste.",
  "metodo.psico.sinHuellasAun": "Aún no has marcado huellas en tu línea de Vida.",
  "metodo.psico.irAHuellas": "Ir a Huellas →",
  "metodo.psico.necesidadesNoCubiertas": "Necesidades no cubiertas",
  "metodo.psico.necesidadesNoCubiertasApoyo": "Lo que necesitabas y no recibiste.",
  "metodo.psico.sinNecesidadesAun": "Aún no has marcado necesidades no cubiertas.",
  "metodo.psico.irANecesidades": "Ir a Necesidades →",
  "metodo.psico.tusNudos": "Tus nudos",
  "metodo.psico.tusNudosApoyo": "La creencia o conflicto que dejó.",
  "metodo.psico.sinNudosAun": "Aún no has nombrado tus nudos.",
  "metodo.psico.irANudos": "Ir a Nudos →",
  "metodo.psico.heridaSinTitulo": "Herida sin título",
  "metodo.psico.miedosSeGuardan": "Cada miedo se guarda según lo escribes.",
  "metodo.psico.nudosSeGuardan": "Cada nudo se guarda según lo seleccionas.",

  // ── Psicología · los arquetipos (columna de Relación y de Dones) ───────
  // La columna que lee la carta astral. Sin carta va bloqueada, y entonces se
  // explica qué se hace aquí y qué falta para completarlo.
  "metodo.psico.arquetiposSinCarta": "Se abren cuando tengas hecha tu carta astral.",
  "metodo.psico.arquetiposRelacionar": "Toca una carta para relacionarla; el ojo abre su lectura.",
  "metodo.psico.arquetiposUnirDon": "Toca una carta para unirla al don activo; el ojo abre su lectura.",
  "metodo.psico.bloqRelacion1":
    "En esta página reúnes en cada relación tus heridas y los arquetipos de tu carta: así ves con qué energía te relacionas y de dónde viene.",
  "metodo.psico.bloqRelacion2":
    "Puedes crear tus relaciones y colocar en ellas tus heridas igualmente, pero para hacerla completa necesitas tu carta astrológica.",
  "metodo.psico.bloqRelacionPagina":
    "Hazla y vuelve: esta página se abre sola en cuanto tus arquetipos existan.",
  "metodo.psico.espejoBloqTitulo": "El espejo necesita tu carta",
  "metodo.psico.espejoBloqNoHaceFalta": "Astrología no es obligatoria para terminar tu recorrido, pero esta parte es de las que más te devuelven: sin tu carta, el espejo se queda a medias.",
  "metodo.psico.espejoBloqIr": "Hacer mi carta astral →",
  "metodo.psico.bloqEspejo1":
    "En esta página pones frente a frente lo que reconoces de ti y los arquetipos de tu carta: el espejo te devuelve tus dones con nombre propio.",
  "metodo.psico.bloqEspejo2":
    "Puedes escribir tus dones igualmente, pero para hacerlo completo necesitas tu carta astrológica.",
  "metodo.psico.heridasApoyo": "Tócalas o arrástralas para relacionarlas.",
  "metodo.psico.irAHeridas": "Ir a Heridas →",
  "metodo.psico.relacionesApoyo": "Cada relación es un box. Ponle título y escribe lo que tú ves.",
  "metodo.psico.relacionArrastra": "Toca o arrastra aquí heridas y arquetipos.",
  "metodo.psico.relacionActivar": "Pulsa este box para activarlo.",
  "metodo.psico.relacionSinTitulo": "Relación sin título",
  "metodo.psico.donesApoyo": "Nombra tu don y une tus arquetipos.",
  "metodo.psico.donUne": "Toca arriba lo que recordaste o una carta de «Tus arquetipos» para unirlo.",
  "metodo.psico.donActivar": "Pulsa este don para activarlo.",

  // ── Psicología · los rótulos del cuaderno de la Síntesis ───────────────
  "metodo.psico.sin.deDondeVengo": "De dónde vengo",
  "metodo.psico.sin.loQueCargue": "Lo que cargué",
  "metodo.psico.sin.loQueDejoHuella": "Lo que dejó huella",
  "metodo.psico.sin.losNudos": "Los nudos",
  "metodo.psico.sin.loQueMeFalto": "Lo que me faltó",
  "metodo.psico.sin.misHeridas": "Mis heridas",
  "metodo.psico.sin.herida": "Herida",
  "metodo.psico.sin.seFormoDe": "Se formó de",
  "metodo.psico.sin.comoMeRelaciono": "Cómo me relaciono",
  "metodo.psico.sin.piezasQueUniste": "Piezas que uniste",
  "metodo.psico.sin.misMiedos": "Mis miedos",
  "metodo.psico.sin.misDones": "Mis dones",
  "metodo.psico.sin.miCarta": "Mi carta",
  "metodo.psico.sin.miCompromiso": "Mi compromiso conmigo mismo",
  "metodo.psico.sin.descargarMapa": "Descargar mi mapa",
  "metodo.psico.sin.descargarLinea": "Descargar mi línea de Vida",
  "metodo.psico.sin.preparandoPdf": "Preparando tu PDF…",

  // ── Psicología · las cuatro preguntas de la brújula ────────────────────
  // Ya no se preguntan (la carta es texto libre), pero los datos guardados
  // siguen apareciendo en la Síntesis y en el PDF.
  "metodo.psico.bru.herida": "¿Qué herida se ha activado?",
  "metodo.psico.bru.necesidad": "¿Qué necesidad hay debajo?",
  "metodo.psico.bru.miedo": "¿Qué miedo está hablando?",
  "metodo.psico.bru.don": "¿Qué don puedes utilizar ahora?",

  // ── Psicología · las dos preguntas del compromiso ──────────────────────
  "metodo.psico.compromisoP1": "¿Qué necesitaste que nadie pudo darte?",
  "metodo.psico.compromisoP2": "¿Cómo puedes empezar a dártelo hoy?",

  // ── Psicología · el cuaderno «Mi mapa» (PDF) ───────────────────────────
  // Los rótulos de los capítulos NO se repiten aquí: el PDF usa los mismos
  // (`metodo.psico.sin.*`) que la Síntesis, para que el papel y la pantalla
  // digan lo mismo. Aquí va solo lo que es del cuaderno.
  // OJO al traducir: la Garamond embebida se come «→» y «✓» sin avisar.
  "metodo.psico.pdf.miMapa": "Mi mapa",
  "metodo.psico.pdf.subtitulo": "Autoconocimiento · Tu historia, contada por ti",
  "metodo.psico.pdf.pieLamina": "Cada punto es uno de los {n} pasos que dejaste escritos.",
  "metodo.psico.pdf.miRecorrido": "Mi recorrido",
  "metodo.psico.pdf.deUnVistazo": "De un vistazo",
  "metodo.psico.pdf.deUnVistazoApoyo":
    "Lo que hay dentro de este cuaderno. Sirve para volver dentro de unos meses sin tener que releerlo entero.",
  "metodo.psico.pdf.relaciones": "Relaciones",
  "metodo.psico.pdf.deDiez": "de 10",
  "metodo.psico.pdf.puntuacionAce": "Puntuación ACE",
  "metodo.psico.pdf.aceResumen":
    "De las diez preguntas del cuestionario ACE respondiste que sí a {n}. En «Lo que cargué» tienes qué significa eso y qué no.",
  "metodo.psico.pdf.noEsDiagnostico":
    "Nada de lo que sigue es un diagnóstico. Son tus palabras, ordenadas. El valor de este cuaderno no está en lo que dice, sino en que lo escribiste tú y puedes volver a él.",
  "metodo.psico.pdf.donesApoyo": "Lo que sabes que tienes, escrito por ti y no por nadie más.",
  "metodo.psico.pdf.cartaApoyo": "Para cuando vuelva a sentirme bloqueado.",
  "metodo.psico.pdf.cierre":
    "No mirabas tu historia para quedarte en ella, sino para transformarla. Este mapa es la prueba de que ya empezaste.",
  "metodo.psico.pdf.archivo": "mi-mapa-psicologia.pdf",

  // ── Psicología · el cuaderno «Mi línea de Vida» (PDF) ──────────────────
  "metodo.psico.pdfLinea.titulo": "Mi línea de Vida",
  "metodo.psico.pdfLinea.subtitulo": "Autoconocimiento · Año a año, contado por ti",
  "metodo.psico.pdfLinea.recorridos": "{n} de {total} años recorridos",
  "metodo.psico.pdfLinea.huellaUna": ". {n} recuerdo dejó huella.",
  "metodo.psico.pdfLinea.huellaVarias": ". {n} recuerdos dejaron huella.",
  "metodo.psico.pdfLinea.miHistoria": "Mi historia",
  "metodo.psico.pdfLinea.vistazoApoyo":
    "Cuánta Vida hay escrita aquí dentro. Los años en blanco no son un fallo: son sitio que dejaste para cuando vuelvas.",
  "metodo.psico.pdfLinea.aniosEscritos": "Años escritos",
  "metodo.psico.pdfLinea.aniosDeVida": "Años de Vida",
  "metodo.psico.pdfLinea.vidaRecorrida": "Vida recorrida",
  "metodo.psico.pdfLinea.entera": "entera",
  "metodo.psico.pdfLinea.loEscribisteTu":
    "Todo lo que sigue lo escribiste tú, con tus palabras y en el orden en que pasó. Nadie ha interpretado nada: esto es tu memoria, puesta en limpio.",
  "metodo.psico.pdfLinea.gestacionApoyo":
    "Lo que sabes, te contaron o imaginas del tiempo en que te esperaban.",
  /** El subtítulo del capítulo de una etapa: un año suelto o un tramo. */
  "metodo.psico.pdfLinea.etapaUnAnio": "{n} años",
  "metodo.psico.pdfLinea.etapaTramo": "De los {desde} a los {hasta} años",
  /** El encabezado de cada año dentro de la etapa. */
  "metodo.psico.pdfLinea.unAnio": "1 año",
  "metodo.psico.pdfLinea.nAnios": "{n} años",
  "metodo.psico.pdfLinea.enBlancoUno": "De los {a} años no guardas recuerdos.",
  "metodo.psico.pdfLinea.enBlancoVarios": "De estos años no guardas recuerdos: {lista}.",
  "metodo.psico.pdfLinea.enBlancoCierre": " Dejarlos en blanco también es contar tu historia.",
  "metodo.psico.pdfLinea.vaciaTitulo": "Tu línea, todavía en blanco",
  "metodo.psico.pdfLinea.vaciaTexto":
    "Aún no hay ningún año escrito. En cuanto empieces a recorrer tu línea de Vida, cada año que cuentes aparecerá aquí, con sus preguntas y tus palabras.",
  "metodo.psico.pdfLinea.cierre":
    "Esta es tu Vida contada por ti, que es la única versión que importa. Vuelve cuando quieras: siempre queda un año por escribir.",
  "metodo.psico.pdfLinea.archivo": "mi-linea-de-vida.pdf",

  // ── Cultura · nombres de paso ──────────────────────────────────────────
  // Un paso se escribe UNA vez: el mismo nombre sirve para el título de su
  // cabecera y para el botón que vuelve a él («← Nombre») desde la página
  // vecina. El CONTENIDO de las seis Historias (eras, momentos y sus viñetas)
  // no cabe aquí: vive en los `culturaHistoria*.ts`, y lo que no esté traducido
  // se sigue leyendo en español.
  "metodo.cultura.paso.intro": "Introducción",
  "metodo.cultura.paso.historias": "Las Historias",
  "metodo.cultura.paso.historia": "La Historia",
  "metodo.cultura.paso.apuntes": "Tus apuntes",

  // ── Cultura · las seis Historias ───────────────────────────────────────
  // El título sale de aquí y no de `culturaHistorias.ts` porque se cita en tres
  // sitios —la rejilla de Historias, la cabecera de su línea del tiempo y el
  // taller de apuntes— y los tres tienen que decir lo mismo. La rejilla lo pinta
  // en mayúsculas ella sola.
  "metodo.cultura.historia.universal": "Historia Universal",
  "metodo.cultura.historia.religiones": "Historia de las religiones",
  "metodo.cultura.historia.filosofia": "Historia de la filosofía",
  "metodo.cultura.historia.ciencia": "Historia de la ciencia",
  "metodo.cultura.historia.medicina": "Historia de la medicina",
  "metodo.cultura.historia.arte": "Historia del arte y la literatura",

  // ── Cultura · la página de una era ─────────────────────────────────────
  // En la primera y en la última era el botón se queda puesto pero apagado (con
  // su explicación), para que no baile la fila de botones de una era a otra.
  "metodo.cultura.era.anterior": "Era anterior",
  "metodo.cultura.era.siguiente": "Era siguiente",
  "metodo.cultura.era.esPrimera": "Es la primera era de la Historia",
  "metodo.cultura.era.esUltima": "Es la última era de la Historia",

  // ── Cultura · Tus apuntes ──────────────────────────────────────────────
  "metodo.cultura.apuntes.intro1":
    "Llévate por escrito lo que has recorrido. Elige de qué Historia quieres los apuntes y dentro marcas las etapas que te interesan: se te monta un cuaderno con eso y nada más.",
  "metodo.cultura.apuntes.intro2":
    "Un cuaderno por Historia, porque las seis juntas no caben en un solo archivo. Puedes volver y montarlos cuantas veces quieras.",
  /** Lo que trae dentro cada Historia, para decidir sin entrar. */
  "metodo.cultura.apuntes.etapa": "{n} etapa",
  "metodo.cultura.apuntes.etapas": "{n} etapas",
  "metodo.cultura.apuntes.momentos": "{n} momentos",

  // ── Pago de una disciplina ─────────────────────────────────────────────
  "metodo.pago.precioReducido": "Ahora a precio reducido",
  "metodo.pago.ahoraNo": "Ahora no",
  "metodo.pago.laAbroYo": "Esta disciplina la abre María cuando sea el momento.",
  "metodo.pago.entendido": "Entendido",
  "metodo.pago.stripe": "Pago seguro a través de Stripe",
  // La casilla del box de pago. Es UNA sola: las condiciones (/terminos,
  // apartado 5) incluyen también el guardado de lo que se escriba para poder
  // personalizar las sesiones con María.
  "metodo.pago.acepto": "Acepto las",
  "metodo.pago.condicionesEnlace": "condiciones de compra",
  "metodo.pago.realizado": "Pago de {disciplina} realizado",
  "metodo.pago.yaPuedes": "Ya puedes acceder.",

  // Fisiología tiene módulo propio: `textos/es/fisiologia.ts`.

  // Ordinal de cada disciplina en la cabecera del box de pago. Va como frase
  // entera y no «{n}ª disciplina» porque en inglés el ordinal es irregular.
  "metodo.pago.ordinal.1": "Primera disciplina",
  "metodo.pago.ordinal.2": "Segunda disciplina",
  "metodo.pago.ordinal.3": "Tercera disciplina",
  "metodo.pago.ordinal.4": "Cuarta disciplina",
  "metodo.pago.ordinal.5": "Quinta disciplina",
  "metodo.pago.ordinal.6": "Sexta disciplina",
  "metodo.pago.ordinal.7": "Séptima disciplina",
  "metodo.pago.ordinal.8": "Octava disciplina",

  // Resumen de cada disciplina en su box de pago.
  "metodo.pago.resumen.astrologia": "Tu carta natal: tus dones, tus conflictos y tus heridas.",
  "metodo.pago.resumen.psicologia": "Reconstruye tu historia y entiende cómo se formó tu mente.",
  "metodo.pago.resumen.ayurveda": "Descubre y cuídate desde tu constitución: tu Doṣha.",
  "metodo.pago.resumen.tcm": "Los Cinco Elementos en ti y las señales de tu cuerpo.",
  "metodo.pago.resumen.fisiologia": "De las partículas a tu cuerpo entero.",
  "metodo.pago.resumen.nutricion": "Cómo te reconstruye la comida que eliges.",
  "metodo.pago.resumen.cabala": "Las dimensiones de tu alma.",
  "metodo.pago.resumen.cultura": "¿De dónde venimos? Filosofía, historia y cultura en el mismo sitio.",
  // La nota que María escribe para la persona en cada página (pestaña lateral).
  "metodo.notaMaria.titulo": "Nota de María",
  "metodo.notaMaria.cerrar": "Cerrar",
} as const;

import React, { useState } from "react";
import { useT } from "../../i18n";
import { Box, Flex, Text } from "@chakra-ui/react";
import { neuropsicologiaBg, neuropsicologiaNom, neuropsicologiaTxt } from "../../GlobalVariables";
import { scrollAcuarela } from "./psicologiaGlow";
import { DisciplinaBgLayer } from "../global/DisciplinaBgLayer";
import { AgendarLlamada } from "../global/AgendarLlamada";
import { LlamadaIcon } from "../global/BotonCompania";
import { CursoCardDetalle } from "../aprendizaje/CursoCardDetalle";
import { useCursosData } from "../../data/cursosApi";
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll";
import { NUDOS, MIEDOS, NECESIDADES_INTRO } from "./psicologiaRecorrido";
import { useMiedos, useNecesidadesIntro, useNudos, useRegulacion } from "./psicologiaRecorrido.en";
import { useAyudaEn, useEjemplosBoxEn } from "./ayudaRecorrido.en";
import { IndiceRecorrido } from "./IndiceRecorrido";

const TINTA = neuropsicologiaTxt;
const PAPEL = "#fbf4e8";
// Halo claro para que la tinta se lea sobre el fondo de acuarela (igual que en
// el resto del recorrido de psicología).
const INK_SHADOW = `0 1px 2px ${PAPEL}, 0 0 6px ${PAPEL}, 0 0 13px ${neuropsicologiaBg}`;

// Barra de scroll de los popups de acuarela (carril transparente: se sigue
// viendo la foto de psicología de punta a punta del box). Vive en psicologiaGlow
// para que la usen todas las cajas del recorrido, no solo estos popups.
const SCROLL_ACUARELA = scrollAcuarela(TINTA);

// Curso (de acceso libre) que se muestra en el popup «Orientación» de cada
// página del recorrido. Varía por página: añade aquí la pareja página → id de
// curso. Las páginas sin entrada no muestran curso (cae al texto de siempre).
// Los ids salen de la tabla `curso` (GET /cursos).
const ORIENTACION_CURSO: Partial<Record<string, string>> = {
  inicio: "cf53523f-9a27-4866-95e3-71e08cef4886",          // Psicología · «Los primeros vínculos»
  problema: "bf6d66b3-48e1-46f7-90c3-639c7f0f0bc4",        // Psicología · «El Trauma»
  "linea-de-Vida": "bf6d66b3-48e1-46f7-90c3-639c7f0f0bc4", // Psicología · «El Trauma»
  huellas: "bf6d66b3-48e1-46f7-90c3-639c7f0f0bc4",         // Psicología · «El Trauma»
  nudos: "cd03ced9-f239-4236-93d4-31eb2e995ef6",           // Psicología · «La Autoestima»
};

// Box de «Ejemplo» con fondo de psicología y una lista de ejemplos, por página.
// Las páginas con entrada aquí abren este box elegante en vez del popup de texto
// de siempre. Edita/añade ejemplos libremente.
// `variante`: "frases" → tarjetas de cita (frases largas); "chips" → etiquetas
// (ítems cortos, p. ej. los nudos); "herida" → ejemplo estructurado
// (Huella → Nudo → Herida). Por defecto "frases".
const EJEMPLOS_BOX: Partial<Record<string, {
  titulo: string;
  subtitulo?: string;
  variante?: "frases" | "chips" | "herida" | "relacion";
  ejemplos?: string[];
  triadas?: { huella: string; necesidad: string; nudo: string; herida: string }[];
  relaciones?: { herida: string; arquetipo: string; relacionTitulo: string; comprension?: string }[];
}>> = {
  problema: {
    titulo: "Ejemplos de problemas",
    ejemplos: [
      "Me cuesta poner límites y acabo agotada por complacer a los demás.",
      "Haga lo que haga, siento que nunca soy suficiente.",
      "Me cuesta confiar; siempre espero que tarde o temprano me fallen.",
      "Necesito tenerlo todo bajo control y vivo en tensión.",
      "Evito los conflictos y me callo lo que de verdad siento.",
      "Me cuesta estar sola y busco constantemente aprobación.",
      "Aplazo lo importante y luego me castigo por no avanzar.",
    ],
  },
  huellas: {
    titulo: "Ejemplos de huellas",
    variante: "chips",
    ejemplos: [
      "La muerte de mi abuela",
      "El día que aprobé el examen",
      "La mudanza a otra ciudad",
      "Mi primer desamor",
      "Cuando nació mi hermana",
      "El divorcio de mis padres",
      "Un verano en casa de mis abuelos",
      "El día que me sentí libre",
    ],
  },
  nudos: {
    titulo: "Ejemplos de nudos",
    ejemplos: NUDOS.ejemplos,
    variante: "chips",
  },
  miedos: {
    titulo: "Ejemplos de miedos",
    ejemplos: MIEDOS.ejemplos,
    variante: "chips",
  },
  dones: {
    titulo: "Ejemplos de dones",
    subtitulo: "(no para copiar: solo para que reconozcas los tuyos)",
    variante: "chips",
    ejemplos: [
      "Escuchar de verdad",
      "Calmar a los demás",
      "Ver soluciones donde otros ven muros",
      "Intuición",
      "Crear con las manos",
      "Poner orden en el caos",
      "Hacer reír",
      "Enseñar con paciencia",
      "Sostener a otros en lo difícil",
      "Imaginar y crear",
      "Liderar sin imponer",
      "Cuidar los detalles",
    ],
  },
  integracion: {
    titulo: "Ejemplo de relación",
    subtitulo: "(ejemplo sencillo orientativo)",
    variante: "relacion",
    relaciones: [
      {
        herida: "Reprimir mis emociones",
        arquetipo: "Saturno en Cáncer",
        relacionTitulo: "Represión emocional por ausencia de permiso en el pasado",
      },
    ],
  },
  heridas: {
    titulo: "Ejemplos de heridas",
    variante: "herida",
    triadas: [
      {
        huella: "Mis padres discutían mucho cuando era pequeño.",
        necesidad: "Seguridad emocional.",
        nudo: "Miedo al conflicto.",
        herida: "Aprendí que cuando alguien levanta la voz algo malo va a pasar; por eso evito discutir, aunque me calle lo que siento.",
      },
      {
        huella: "Mis padres criticaban mucho mis errores.",
        necesidad: "Validación emocional.",
        nudo: "Perfeccionismo.",
        herida: "Aprendí que equivocarme hacía que valiera menos.",
      },
    ],
  },
};

interface Seccion { titulo: string; cuerpo: string[] }
interface Ayuda { ejemplo: Seccion; ayuda: Seccion; orientacion: Seccion }

// ── Contenido por página del recorrido (editable) ──
export const AYUDA_RECORRIDO: Record<string, Ayuda> = {
  inicio: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "El Mapa te lleva de tu historia a tus patrones y a su raíz.",
        "Por ejemplo: recordarás un año de tu Vida, marcarás lo que dejó huella, nombrarás un nudo como «miedo al rechazo» y descubrirás de dónde nace.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo funciona?",
      cuerpo: [
        "Avanza por las etapas en orden, sin prisa.",
        "Todo lo que escribes se guarda solo y es solo para ti.",
        "Puedes volver atrás cuando quieras.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No es un test ni hay respuestas correctas.",
        "La idea es que tú construyas tus propias conexiones.",
        "Si puedes, comparte el proceso con alguien de confianza.",
      ],
    },
  },
  problema: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Escribe con tus palabras lo que hoy te pesa.",
        "Por ejemplo: «Me cuesta poner límites y acabo agotada por complacer a los demás.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Escribe libremente, sin ordenar ni corregir.",
        "No tienes que encontrar la causa: solo describir lo que sientes hoy.",
        "Pulsa Guardar cuando quieras.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Nombrar el problema ya es empezar a mirarlo.",
        "No busques la palabra perfecta; busca la honesta.",
      ],
    },
  },
  necesidades: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Cada celda es una necesidad de la infancia. Ábrela para ver la respuesta sana de un cuidador.",
        "Por ejemplo, en «Seguridad emocional» marcarías «Me faltó» si de niño te sentías solo ante el miedo o la tristeza.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Pulsa el botón del centro de cada celda para abrirla.",
        "Lee la respuesta sana y marca cómo lo viviste tú: la recibí, a veces o me faltó.",
        "La celda cambia de color según lo que marques. Puedes cambiar tu respuesta cuando quieras.",
      ],
    },
    // «Orientación» en esta página abre el popup explicativo de cómo funciona
    // (antes era un botón «¿Cómo funciona?» propio de la página).
    orientacion: {
      titulo: NECESIDADES_INTRO.titulo,
      cuerpo: [
        NECESIDADES_INTRO.subtitulo,
        NECESIDADES_INTRO.texto,
      ],
    },
  },
  ace: {
    ejemplo: {
      titulo: "¿Qué es esto?",
      cuerpo: [
        "El test ACE mide las experiencias adversas que viviste en tu hogar antes de los 18 años: maltrato, abandono y disfunción familiar.",
        "Son 10 preguntas de sí o no. Cada «sí» suma un punto (de 0 a 10). No es una nota ni un juicio: solo pone nombre a lo que cargaste.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Lee cada pregunta y responde Sí o No con honestidad. Puedes cambiar tu respuesta cuando quieras.",
        "Al responder las 10, aparecerá tu puntuación y su interpretación.",
        "Todo se guarda solo y es solo para ti.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Una puntuación alta no es una condena: es un factor de riesgo, no un destino.",
        "Este test no es un diagnóstico. Si algo remueve demasiado, busca apoyo: pedir ayuda también es cuidarse.",
      ],
    },
  },
  des: {
    ejemplo: {
      titulo: "¿Qué es esto?",
      cuerpo: [
        "El DES-II (Escala de Experiencias Disociativas, de Carlson y Putnam) recoge 28 experiencias cotidianas de desconexión: momentos en los que la memoria, el cuerpo o el mundo dejan de sentirse del todo tuyos.",
        "En cada una marcas qué porcentaje del tiempo te pasa, de 0 (nunca) a 100 (siempre). No es una nota ni un diagnóstico.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Lee cada frase y marca el porcentaje de tiempo que te ocurre. Puedes cambiar tu respuesta cuando quieras.",
        "Cuenta solo los momentos en los que NO estás bajo los efectos del alcohol ni de otras drogas.",
        "No le des muchas vueltas: la primera intuición suele ser la más honesta. Todo se guarda solo.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Desconectarse no es locura ni debilidad: es lo que hace la mente cuando no puede huir ni pelear. Casi todo el mundo lo hace un poco.",
        "Si al leer las preguntas te reconoces demasiado y te asusta, no lo mires sola: pide una llamada y lo vemos juntas.",
      ],
    },
  },
  cerebro: {
    ejemplo: {
      titulo: "¿Qué es esto?",
      cuerpo: [
        "Un mapa de cuatro zonas del cerebro que la adversidad sostenida deja tocadas: la alarma, el archivo de los recuerdos, la parte que piensa y el freno de emergencia del cuerpo.",
        "Lo que enciende cada zona son TUS respuestas a los dos tests que acabas de hacer. No es una prueba de imagen: nadie te ha mirado el cerebro.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se lee?",
      cuerpo: [
        "Toca una zona del dibujo (o su nombre) para abrir su ficha: qué hace, qué le hizo lo que viviste, cómo se nota hoy y qué la cambia.",
        "Debajo de cada barra tienes de dónde sale, para que sepas siempre qué estás mirando.",
        "No hay nada que rellenar: esta página solo se lee.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Si te reconoces en varias zonas, no es que estés rota: es que tu cerebro hizo bien su trabajo cuando tocaba sobrevivir.",
        "Nada de esto es permanente. Lo que se aprendió con miedo se reaprende con seguridad, y eso es justo lo que viene a partir de aquí.",
      ],
    },
  },
  "linea-de-Vida": {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Reconstruye tu Vida año a año, como las páginas de un libro.",
        "Por ejemplo, en «Año 8»: «Nos mudamos de ciudad. Me costó hacer amigos. Me sentía solo.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Toca un año para abrir su página y responder lo que recuerdes.",
        "Si no recuerdas nada de un año, márcalo como «sin recuerdos».",
        "Recorre toda tu Vida, desde que naciste hasta hoy.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No necesitas recordarlo todo ni en orden.",
        "Escribe lo que surja; un pequeño detalle puede abrir una puerta.",
      ],
    },
  },
  familia: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Colocas a tu familia y eliges para cada uno el personaje o el animal que se le parece.",
        "Por ejemplo: tu padre, un león; tu madre, un lobo y un ángel; tu hermana, un erizo. No hay imágenes buenas ni malas: solo la que a ti te viene.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Toca un «+» junto a una foto para añadir a alguien: arriba las generaciones anteriores (padres, abuelos), a los lados tu generación (hermanos, pareja) y abajo tus hijos.",
        "Se abre su ventana: ponle nombre y parentesco (y su foto, si quieres) y elige el personaje o el animal que asocias con esa persona. Puedes elegir hasta dos.",
        "Toca una imagen ya elegida para quitarla. Todo se guarda solo.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No lo pienses mucho: quédate con la primera imagen que te venga, aunque no sepas explicar por qué.",
        "La imagen no juzga a nadie: dice cómo lo viviste tú.",
        "En la página siguiente tendrás esta misma familia para escribir sobre cada persona.",
      ],
    },
  },
  genograma: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Tienes tu familia delante: toca a una persona y escribe sobre ella.",
        "Por ejemplo, en la ficha de tu madre: «Nos queríamos mucho, pero me faltó que me escuchara cuando lo pasaba mal.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Toca un «+» junto a una foto para añadir a alguien: arriba las generaciones anteriores (padres, abuelos), a los lados tu generación (hermanos, pareja) y abajo tus hijos.",
        "Se abre su ficha: ponle foto, nombre y parentesco, y escribe lo que quieras de esa persona.",
        "Toca cualquier foto para volver a abrir su ficha. Todo se guarda solo.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Coloca a quien de verdad te formó, aunque no sea familia de sangre; y también a quien faltó.",
        "No hace falta que el árbol esté completo ni ordenado: es tu mapa, no un documento oficial.",
        "Si duele mirar a alguien, escribe solo lo que puedas hoy. Puedes volver cuando quieras.",
      ],
    },
  },
  huellas: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Relee tu historia y marca con ◈ lo que dejó huella en ti.",
        "Por ejemplo, marcarías: «La muerte de mi abuela» o «El día que aprobé el examen».",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Pulsa ◈ junto a un recuerdo para marcarlo como huella.",
        "Vuelve a pulsarlo para quitarlo.",
        "Pasa las páginas para recorrer todos tus años.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Una huella no es solo lo doloroso: también lo que te formó.",
        "Marca lo que aún resuena, aunque no sepas por qué.",
      ],
    },
  },
  nudos: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Un nudo es un patrón o conflicto que te acompaña hoy.",
        "Por ejemplo: «Miedo al rechazo», «Necesidad de control», «No sentirme suficiente».",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Escribe un nudo y pulsa Añadir.",
        "Puedes inspirarte en los ejemplos sugeridos.",
        "Quita con la ✕ los que no sientas tuyos.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No busques explicaciones perfectas.",
        "Observa simplemente lo que sientes presente en tu Vida ahora.",
      ],
    },
  },
  heridas: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Una herida une una experiencia con la necesidad que dejó sin cubrir y la creencia que nació de ahí.",
        "Huella: «Mis padres discutían mucho cuando era pequeño».",
        "Necesidad no cubierta: «Seguridad emocional».",
        "Nudo: «Miedo al conflicto».",
        "Y tú escribes: «Aprendí que cuando alguien levanta la voz algo malo va a pasar; por eso evito discutir, aunque me calle lo que siento.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Pulsa «+ Añadir herida» para crear una.",
        "Toca (o arrastra) las huellas y los nudos que sientas relacionados: se añaden a la herida activa y se iluminan con su color.",
        "Ponle un título y describe qué dejó en ti esa experiencia.",
      ],
    },
    // «Orientación» en esta página abre el popup de «cómo se hace» (antes era un
    // botón propio de la página, encima de las tres columnas).
    orientacion: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Toca las huellas, los nudos y las necesidades no cubiertas que sientas parte de una misma herida: se iluminan con su color.",
        "Cuando la tengas reunida, pulsa «He terminado esta herida».",
        "Ponle un nombre y pulsa «Guardar herida».",
        "La herida aparece abajo, en su propio color. Verás todas juntas en la página «Tus heridas».",
      ],
    },
  },
  integracion: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Relaciona un nudo con un arquetipo de tu carta astral.",
        "Por ejemplo: «Soledad» + «Saturno en Casa 1» → «Aprendí pronto a sostenerme sola.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Crea una relación con «+ Añadir relación».",
        "Toca (o arrastra) nudos y arquetipos para reunirlos; el ojo de cada carta abre su lectura.",
        "Ponle título y escribe lo que tú ves.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "La plataforma no interpreta por ti: la comprensión la escribes tú.",
        "Deja que los símbolos dialoguen; no busques respuestas rápidas.",
      ],
    },
  },
  // `mapa` es la clave interna de la página «Integración» (el ejercicio posterior
  // a Relación, donde transformas cada patrón en una narrativa más sana).
  mapa: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Toma una de tus relaciones y transfórmala en una verdad más sana.",
        "Por ejemplo, de «Mi valor depende de hacerlo perfecto» a «Mi valor no depende de hacerlo perfecto».",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Para cada relación responde las cuatro preguntas con calma.",
        "Reconoce qué protegía el patrón, qué te cuesta, qué quieres creer ahora y qué recordar.",
        "Todo se guarda solo; pulsa Guardar cuando quieras.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No se trata de seguir analizando el pasado, sino de empezar a escribir una historia nueva.",
        "Sé amable contigo: el patrón un día te protegió. Hoy puedes elegir otra verdad.",
      ],
    },
  },
  regulacion: {
    ejemplo: {
      titulo: "¿Qué es esto?",
      cuerpo: [
        "No es EMDR ni una terapia: es un espacio para descargar y calmar tu sistema nervioso.",
        "Mientras el audio pasa de un oído al otro, escribes lo que necesites soltar, sin ordenarlo.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Ponte los auriculares y elige UNA sola cosa para trabajar hoy, no todo a la vez.",
        "Dale al play y escribe libremente lo que vaya surgiendo.",
        "Si en algún momento te supera, pulsa «Necesito parar»: el audio se detiene y te acompañamos a volver al presente.",
      ],
    },
    orientacion: {
      titulo: "Cuídate aquí",
      cuerpo: [
        "Ve despacio y a tu ritmo. Parar también es avanzar.",
        "Termina siempre con el cierre, para no levantarte en carne viva.",
        "Si esto remueve mucho, busca apoyo profesional o agenda una llamada de compañía.",
      ],
    },
  },
  dones: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Un don no es lo que aprendiste con esfuerzo, sino lo que se te da con naturalidad.",
        "Por ejemplo, a la pregunta «¿Qué te piden que ayudes a resolver?» quizá respondas: «Siempre me buscan para desahogarse; sé escuchar sin juzgar.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Responde las preguntas con calma; no hay respuestas correctas.",
        "Todo se guarda solo. Puedes dejarlo a medias y volver.",
        "Cuando termines, pasa al espejo: allí verás lo que has escrito y nombrarás tus dones.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No te frenes por pudor: aquí nadie más te lee.",
        "Si una pregunta te cuesta, piensa en lo que los demás agradecen de ti.",
      ],
    },
  },
  "dones-espejo": {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Leyendo tus respuestas, quizá reconozcas dones como: «Escucha», «Intuición», «Sostener a otros».",
        "Junto a ellos, los arquetipos de tu carta pueden confirmar lo que ya ves en ti.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Relee tus respuestas y observa qué se repite.",
        "Escribe cada don que reconozcas y pulsa Añadir.",
        "Quita con la ✕ los que no sientas del todo tuyos.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Reconocer es más fácil que inventar: nombra lo que ya está ahí.",
        "Un don también puede nacer de una herida. Lo que te rompió también te dio algo.",
      ],
    },
  },
  miedos: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Un miedo es algo que temes que ocurra y que condiciona cómo vives hoy.",
        "Por ejemplo: «A quedarme solo», «A no ser suficiente», «A que me abandonen».",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Escribe un miedo y pulsa Añadir.",
        "Puedes inspirarte en los ejemplos sugeridos.",
        "Quita con la ✕ los que no sientas tuyos. En la página siguiente los enfrentarás uno a uno.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No los suavices ni los justifiques: escríbelos tal y como aparecen.",
        "Nombrar un miedo ya le quita parte de su fuerza.",
      ],
    },
  },
  "miedos-preguntas": {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Toma un miedo y míralo de frente respondiendo a las preguntas.",
        "Por ejemplo, ante «Al fracaso»: qué es lo peor que pasaría, qué probabilidad real tiene, cómo lo afrontarías y qué le dirías a alguien que quieres.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Cada miedo es un box con varias preguntas. Respóndelas con calma.",
        "No hay respuestas correctas: solo tu verdad.",
        "Todo se guarda solo; puedes dejarlo a medias y volver.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No se trata de vencer el miedo de golpe, sino de desarmarlo mirándolo con calma.",
        "Casi siempre, cuando lo miramos de frente, deja de ser tan grande como parecía.",
      ],
    },
  },
  compromiso: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Pon en palabras lo que te faltó y un gesto concreto para dártelo hoy.",
        "Por ejemplo: «Necesité que me dijeran que estaba bien equivocarme» → «Hoy, cuando falle, me hablaré con la misma suavidad con la que hablaría a un amigo.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Responde las dos preguntas con calma: qué necesitaste y cómo empezar a dártelo hoy.",
        "No busques grandes propósitos: un gesto pequeño y real vale más.",
        "Todo se guarda solo; pulsa Guardar cuando quieras.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "El compromiso no es contigo del pasado, sino contigo de hoy.",
        "Elige algo que puedas cumplir de verdad: cuidarte se entrena en lo pequeño.",
      ],
    },
  },
  brujula: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Escríbete una carta para tu yo del futuro, para cuando vuelvas a bloquearte.",
        "Por ejemplo: «Cuando sientas que no puedes, recuerda que ya cruzaste esto antes. Respira, pide ayuda y da un solo paso.»",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se hace?",
      cuerpo: [
        "Escribe con tus palabras lo que te gustaría recordar en un momento difícil.",
        "Háblate con cariño, como le hablarías a alguien a quien quieres.",
        "Se guarda solo; podrás releerlo siempre que lo necesites.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No es para juzgarte: es para recordarte el camino que ya conoces.",
        "Escríbelo desde tu parte más serena, la que sabe que esto también pasará.",
      ],
    },
  },
  sintesis: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "Cada fila reúne una cadena completa de tu historia.",
        "Por ejemplo: «No soy suficiente» → «Equivocarme me hacía valer menos» → «Ascendente Virgo» → «Perfeccionismo» → «Mi valor no depende de hacerlo perfecto» → Aprendizaje: «Autoaceptación».",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se lee?",
      cuerpo: [
        "Observa tu camino completo, sin prisa.",
        "Elige para cada relación el aprendizaje que quieres llevarte.",
        "Despídete escribiendo el capítulo que quieres empezar a vivir.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "No hay más análisis ni más heridas: solo comprensión, integración y dirección.",
        "Esta página es para contemplar lo que ya eres capaz de ver.",
      ],
    },
  },
  emociones: {
    ejemplo: {
      titulo: "Un ejemplo",
      cuerpo: [
        "«Estoy mal» casi nunca es la palabra exacta.",
        "Por ejemplo: empiezas en Miedo, sigues por Inseguro y acabas en Insuficiente. Y entonces reconoces lo que te pasa de verdad.",
      ],
    },
    ayuda: {
      titulo: "¿Cómo se usa?",
      cuerpo: [
        "Empieza por el centro: la emoción básica que más se parezca a lo que sientes.",
        "Ve hacia fuera, hasta la palabra que te haga decir «esto es».",
        "Toca cualquier palabra y verás las tres cosas por las que se reconoce.",
      ],
    },
    orientacion: {
      titulo: "Orientación",
      cuerpo: [
        "Esta página no guarda nada: es tuya para consultarla cuando quieras.",
        "Vuelve aquí siempre que no sepas nombrar lo que sientes.",
        "Puedes sentir dos emociones a la vez, y de familias distintas. También es normal.",
      ],
    },
  },
};

function BotonAyuda({ children, onClick, icon }: { children: React.ReactNode; onClick: () => void; icon?: React.ReactNode }) {
  return (
    <Box as="button" onClick={onClick}
         position="relative" overflow="hidden"
         px={{ base: 4, md: 5 }} py={2} borderRadius="full"
         border={`1.5px solid ${TINTA}`} fontFamily="'EB Garamond', serif" fontWeight="700"
         fontSize={{ base: "xs", md: "sm" }} letterSpacing="0.03em" cursor="pointer" whiteSpace="nowrap"
         transition="all 0.18s"
         _hover={{ transform: "translateY(-2px)" }}>
      {/* Fondo: imagen de la disciplina (psicología) recortada al pill */}
      <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="full" />
      <Box as="span" position="relative" zIndex={1} color={TINTA}
           display="inline-flex" alignItems="center" gap={{ base: 1.5, md: 2 }}
           style={{ textShadow: `0 1px 2px ${PAPEL}, 0 0 8px ${PAPEL}` }}>
        {icon}
        {children}
      </Box>
    </Box>
  );
}

/** Grupo fijo de botones de ayuda (abajo a la derecha) + sus popups, común a
 *  todo el recorrido de psicología. `pagina` elige el contenido.
 *
 *  Ya NO hay botón «Ejemplo» (decisión de María, sep-2026): se unificó con
 *  «Orientación», que abre UN solo popup con la orientación de la página, sus
 *  ejemplos (el box elegante de EJEMPLOS_BOX si la página lo tiene; si no, la
 *  sección de texto) y, al final, el curso de acceso libre si le corresponde.
 *
 *  La página `inicio` es especial: solo muestra «¿Necesitas ayuda?» (que abre la
 *  reserva de llamada para hacer el recorrido acompañado) y «Orientación» (que
 *  abre un popup con un curso de acceso libre). */
const MOSTRAR_BOTONES_AYUDA = false;

export function AyudaRecorrido({ pagina, ocultarCompania }: { pagina: keyof typeof AYUDA_RECORRIDO; ocultarCompania?: boolean }) {
  const t = useT();
  // Popups.
  const [orientacionOpen, setOrientacionOpen] = useState(false);     // el popup unificado
  const [acompPreguntaOpen, setAcompPreguntaOpen] = useState(false); // paso previo "¿Necesitas ayuda?"
  const [companiaOpen, setCompaniaOpen] = useState(false);           // calendario de reserva
  const [cursoOpen, setCursoOpen] = useState(false);                 // curso suelto (solo la página inicio)
  const [preparacionOpen, setPreparacionOpen] = useState(false);     // box «Antes de empezar» (pág. regulación)

  // El texto de esta ayuda se pega encima AL PINTAR: `AYUDA_RECORRIDO` y
  // `EJEMPLOS_BOX` son objetos de nivel de módulo y se quedarían congelados en
  // el idioma con el que arrancó la página. El inglés de los tres popups vive
  // en `ayudaRecorrido.en.ts`; los cuatro trozos que salen de los ficheros de
  // datos (nudos, miedos, Necesidades y la preparación de Narra) traen el suyo.
  const ayudaEn = useAyudaEn(pagina as string);
  const ejemplosEn = useEjemplosBoxEn(pagina as string);
  const nudosTxt = useNudos();
  const miedosTxt = useMiedos();
  const necesidadesIntro = useNecesidadesIntro();
  const regulacion = useRegulacion();

  const contenido = AYUDA_RECORRIDO[pagina];
  const esInicio = pagina === "inicio";

  // Curso de acceso libre de esta página (si lo hay).
  const { cursosData } = useCursosData();
  const cursoId = ORIENTACION_CURSO[pagina as string];
  const curso = cursoId
    ? Object.values(cursosData).flatMap((m) => m.cursos).find((c) => c.id === cursoId)
    : undefined;

  // Box de ejemplos de esta página (si lo hay).
  const ejemplosBoxEs = EJEMPLOS_BOX[pagina as string];
  // El inglés encima del español y, en nudos y miedos, la lista que ya sirve
  // traducida el fichero de datos (allí es donde vive, no aquí).
  const ejemplosBox = ejemplosBoxEs && {
    ...ejemplosBoxEs,
    ...(ejemplosEn ?? {}),
    ...(pagina === "nudos" ? { ejemplos: nudosTxt.ejemplos } : {}),
    ...(pagina === "miedos" ? { ejemplos: miedosTxt.ejemplos } : {}),
  };

  // Bloquea el scroll del fondo mientras cualquier popup esté abierto.
  useLockBodyScroll(orientacionOpen || acompPreguntaOpen || companiaOpen || cursoOpen || preparacionOpen);

  if (!contenido) return null;
  // Las dos secciones del popup unificado, con el inglés pegado encima si esa
  // página lo tiene. En Necesidades la orientación es su intro explicativa.
  const secOrientacionBase = ayudaEn?.orientacion ?? contenido.orientacion;
  const secOrientacion = pagina === "necesidades"
    ? { ...secOrientacionBase, titulo: necesidadesIntro.titulo, cuerpo: [necesidadesIntro.subtitulo, necesidadesIntro.texto] }
    : secOrientacionBase;
  const secEjemplo = ayudaEn?.ejemplo ?? contenido.ejemplo;

  return (
    <>
      {/* Índice del recorrido (botón flotante abajo a la izquierda). Con bloqueo
          secuencial persistido en BD: bloquea los pasos posteriores al máximo
          desbloqueado y los va abriendo al llegar al siguiente. */}
      <IndiceRecorrido progresoKey="psicologia" registroKey="psicologia" />

      {/* Los botones «Orientación» y «Agenda una llamada» están APAGADOS en todos los cursos (decisión de María, 2026-12-04).
          Para volver a encenderlos: MOSTRAR_BOTONES_AYUDA = true. */}
      {MOSTRAR_BOTONES_AYUDA && <Flex position="fixed" bottom={{ base: "78px", md: "98px" }} right={{ base: 4, md: 6 }} zIndex={20}
            direction="column" align="flex-end" gap={2}>
        {/* Orden fijo de la columna: Orientación arriba y «Agenda una llamada»
            SIEMPRE abajo del todo. (El botón «Ejemplo» ya no existe: sus
            ejemplos viven dentro del popup de Orientación.) */}
        {esInicio ? (
          <>
            <BotonAyuda onClick={() => setCursoOpen(true)}>{t("metodo.ayuda.orientacion")}</BotonAyuda>
            <BotonAyuda onClick={() => setAcompPreguntaOpen(true)} icon={<LlamadaIcon size={{ base: "14px", md: "16px" }} />}>{t("llamada.agenda")}</BotonAyuda>
          </>
        ) : (
          <>
            <BotonAyuda onClick={() => {
              if (pagina === "regulacion") setPreparacionOpen(true);   // «Antes de empezar»
              else setOrientacionOpen(true);
            }}>{t("metodo.ayuda.orientacion")}</BotonAyuda>
            {!ocultarCompania && (
              <BotonAyuda onClick={() => setAcompPreguntaOpen(true)} icon={<LlamadaIcon size={{ base: "14px", md: "16px" }} />}>{t("llamada.agenda")}</BotonAyuda>
            )}
          </>
        )}
      </Flex>}

      {/* Popup previo «¿Necesitas ayuda?» → invita a hacerlo acompañado */}
      {acompPreguntaOpen && (
        <Box position="fixed" inset={0} zIndex={2300} display="flex" alignItems="center" justifyContent="center"
             px={{ base: 4, md: 10 }} py={{ base: 6, md: 10 }} bg="rgba(0,0,0,0.82)"
             sx={{ backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
             onClick={() => setAcompPreguntaOpen(false)} fontFamily="'EB Garamond', serif">
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} position="relative" w="100%" maxW="460px"
               borderRadius="2xl" overflow="hidden" boxShadow={`0 30px 80px rgba(40,18,4,0.55)`}>
            <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
            <Box position="relative" zIndex={1} px={{ base: 9, md: 14 }} py={{ base: 12, md: 16 }} textAlign="center">
              <Box as="button" onClick={() => setAcompPreguntaOpen(false)} position="absolute" top={3} right={3}
                   w="34px" h="34px" borderRadius="full" bg="rgba(255,251,243,0.7)" border={`1px solid ${TINTA}44`}
                   color={TINTA} display="flex" alignItems="center" justifyContent="center" fontSize="md" cursor="pointer"
                   _hover={{ bg: "rgba(255,251,243,0.95)", borderColor: TINTA }}>✕</Box>
              <Flex align="center" justify="center" gap={{ base: 2.5, md: 3 }} color={TINTA} mb={5}
                    style={{ textShadow: INK_SHADOW }}>
                <LlamadaIcon size={{ base: "22px", md: "26px" }} />
                <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" lineHeight="1.4">
                  {t("llamada.agenda")}
                </Text>
              </Flex>
              <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} opacity={0.85} lineHeight="1.8" mb={7}>
                {t("llamada.acompanarTexto")}
              </Text>
              <Box as="button" onClick={() => { setAcompPreguntaOpen(false); setCompaniaOpen(true); }}
                   px={9} py={3} borderRadius="full" bg={TINTA} color={PAPEL} border={`1px solid ${TINTA}`}
                   fontFamily="'EB Garamond', serif" fontWeight="700" fontSize={{ base: "md", md: "lg" }} letterSpacing="0.06em"
                   cursor="pointer" boxShadow={`0 6px 20px rgba(94,45,16,0.32)`} transition="all 0.2s"
                   _hover={{ transform: "translateY(-2px)", boxShadow: `0 10px 28px rgba(94,45,16,0.42)` }}>
                {t("llamada.acompanar")}
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Popup «¿Necesitas ayuda?» → recorrido acompañado (reserva de llamada) */}
      {companiaOpen && (
        <Box position="fixed" inset={0} zIndex={2300} display="flex" alignItems="flex-start" justifyContent="center"
             px={{ base: 3, md: 10 }} py={{ base: 5, md: 10 }} bg="rgba(0,0,0,0.82)"
             sx={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
             onClick={() => setCompaniaOpen(false)} fontFamily="'EB Garamond', serif" overflowY="auto">
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} position="relative" w="100%" maxW="640px" my="auto">
            <Box as="button" onClick={() => setCompaniaOpen(false)} position="absolute" top={3} right={3} zIndex={2}
                 w="36px" h="36px" borderRadius="full"
                 bg="rgba(255,251,243,0.85)" border={`1px solid ${TINTA}44`} color={TINTA}
                 display="flex" alignItems="center" justifyContent="center" fontSize="lg" cursor="pointer"
                 _hover={{ bg: "#fff" }}>✕</Box>
            <AgendarLlamada
              color={neuropsicologiaTxt}
              bgColor={neuropsicologiaBg}
              disciplinaNom={neuropsicologiaNom}
              tipo="compania"
              titulo={t("metodo.ayuda.prefieresCompania")}
              subtitulo={t("metodo.ayuda.recorreConmigo")}
            />
          </Box>
        </Box>
      )}

      {/* Popup «Orientación» UNIFICADO (páginas no-inicio): la orientación de la
          página + sus ejemplos (el box elegante si la página tiene EJEMPLOS_BOX;
          si no, la sección de texto) + el curso de acceso libre al final, si le
          corresponde. Antes eran hasta tres popups con un botón cada uno. */}
      {orientacionOpen && (
        <Box position="fixed" inset={0} zIndex={2300} display="flex" alignItems="center" justifyContent="center"
             px={{ base: 4, md: 10 }} py={{ base: 6, md: 10 }} bg="rgba(0,0,0,0.82)"
             sx={{ backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
             onClick={() => setOrientacionOpen(false)} fontFamily="'EB Garamond', serif" overflowY="auto">
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} position="relative" w="100%" maxW="520px" my="auto"
               borderRadius="2xl" overflow="hidden" boxShadow={`0 30px 80px rgba(40,18,4,0.55)`}>
            <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
            <Box position="relative" zIndex={1} px={{ base: 6, md: 10 }} py={{ base: 9, md: 12 }}
                 maxH={{ base: "calc(100dvh - 64px)", md: "calc(100vh - 96px)" }} overflowY="auto"
                 sx={SCROLL_ACUARELA}>
              <Box as="button" onClick={() => setOrientacionOpen(false)} position="absolute" top={3} right={3} zIndex={2}
                   w="34px" h="34px" borderRadius="full" bg="rgba(255,251,243,0.7)" border={`1px solid ${TINTA}44`}
                   color={TINTA} display="flex" alignItems="center" justifyContent="center" fontSize="md" cursor="pointer"
                   _hover={{ bg: "rgba(255,251,243,0.95)", borderColor: TINTA }}>✕</Box>

              {/* ── La orientación ── */}
              <Text color={TINTA} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" textAlign="center" lineHeight="1.3"
                    pr={6} style={{ textShadow: INK_SHADOW }}>
                {secOrientacion.titulo}
              </Text>
              <Box h="1px" w="55%" maxW="220px" mx="auto" my={5} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />
              <Flex direction="column" gap={3}>
                {secOrientacion.cuerpo.map((p, i) => (
                  <Text key={i} color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7"
                        style={{ textShadow: INK_SHADOW }}>
                    {p}
                  </Text>
                ))}
              </Flex>

              {/* ── Los ejemplos (si esta página tiene) ── */}
              {(ejemplosBox || secEjemplo) && (
                <>
                  <Box h="1px" w="55%" maxW="220px" mx="auto" my={6} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />
                  <Text color={TINTA} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" textAlign="center" lineHeight="1.3"
                        style={{ textShadow: INK_SHADOW }}>
                    {ejemplosBox ? ejemplosBox.titulo : secEjemplo.titulo}
                  </Text>
                </>
              )}
              {!ejemplosBox && secEjemplo && (
                <Flex direction="column" gap={3} mt={4}>
                  {secEjemplo.cuerpo.map((p, i) => (
                    <Text key={i} color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7"
                          fontStyle={i >= 1 ? "italic" : "normal"} style={{ textShadow: INK_SHADOW }}>
                      {p}
                    </Text>
                  ))}
                </Flex>
              )}
              {ejemplosBox && ejemplosBox.subtitulo && (
                <Text color={TINTA} fontSize={{ base: "xs", md: "sm" }} fontStyle="italic" textAlign="center"
                      opacity={0.7} mt={1.5}>
                  {ejemplosBox.subtitulo}
                </Text>
              )}
              {ejemplosBox && <Box h={{ base: 4, md: 5 }} />}
              {ejemplosBox && (<>

              {ejemplosBox.variante === "herida" ? (
                <Flex direction="column" gap={4}>
                  {(ejemplosBox.triadas ?? []).map((t, i) => (
                    <Box key={i} px={{ base: 4, md: 5 }} py={{ base: 4, md: 4 }} borderRadius="xl"
                         bg="rgba(255,251,243,0.72)" border={`1px solid ${TINTA}33`}
                         sx={{ backdropFilter: "blur(4px)" }}>
                      <Flex direction="column" gap={2.5}>
                        {([["Huella", t.huella], ["Necesidad no cubierta", t.necesidad], ["Nudo", t.nudo], ["Herida", t.herida]] as const).map(([label, texto]) => (
                          <Box key={label}>
                            <Text color={TINTA} fontSize="2xs" fontWeight="700" letterSpacing="0.18em" textTransform="uppercase"
                                  opacity={0.7} mb={0.5} style={{ textShadow: INK_SHADOW }}>
                              {label}
                            </Text>
                            <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontStyle="italic" lineHeight="1.6">
                              «{texto}»
                            </Text>
                          </Box>
                        ))}
                      </Flex>
                    </Box>
                  ))}
                </Flex>
              ) : ejemplosBox.variante === "relacion" ? (
                <Flex direction="column" gap={6}>
                  {(ejemplosBox.relaciones ?? []).map((r, i) => (
                    <Flex key={i} direction="column" gap={3}>
                      <Box>
                        <Text color={TINTA} fontSize="2xs" fontWeight="700" letterSpacing="0.18em" textTransform="uppercase"
                              opacity={0.7} mb={0.5} style={{ textShadow: INK_SHADOW }}>{t("metodo.ayuda.herida")}</Text>
                        <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontStyle="italic" lineHeight="1.6"
                              style={{ textShadow: INK_SHADOW }}>
                          «{r.herida}»
                        </Text>
                      </Box>
                      <Box>
                        <Text color={TINTA} fontSize="2xs" fontWeight="700" letterSpacing="0.18em" textTransform="uppercase"
                              opacity={0.7} mb={0.5} style={{ textShadow: INK_SHADOW }}>{t("metodo.ayuda.arquetipo")}</Text>
                        <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                          {r.arquetipo}
                        </Text>
                      </Box>
                      <Box>
                        <Text color={TINTA} fontSize="2xs" fontWeight="700" letterSpacing="0.18em" textTransform="uppercase"
                              opacity={0.7} mb={0.5} style={{ textShadow: INK_SHADOW }}>{t("metodo.ayuda.relacion")}</Text>
                        <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontWeight="700" lineHeight="1.4"
                              style={{ textShadow: INK_SHADOW }}>
                          {r.relacionTitulo}
                        </Text>
                        {r.comprension && (
                          <Text color={TINTA} fontSize={{ base: "sm", md: "md" }} lineHeight="1.6" mt={0.5} opacity={0.92}
                                style={{ textShadow: INK_SHADOW }}>
                            {r.comprension}
                          </Text>
                        )}
                      </Box>
                    </Flex>
                  ))}
                </Flex>
              ) : ejemplosBox.variante === "chips" ? (
                <Flex wrap="wrap" gap={2.5} justify="center">
                  {(ejemplosBox.ejemplos ?? []).map((ej, i) => (
                    <Box key={i} px={{ base: 3.5, md: 4 }} py={2} borderRadius="full"
                         bg="rgba(255,251,243,0.72)" border={`1px solid ${TINTA}33`}
                         sx={{ backdropFilter: "blur(4px)" }}>
                      <Text color={TINTA} fontSize={{ base: "sm", md: "md" }} lineHeight="1.3" whiteSpace="nowrap">
                        {ej}
                      </Text>
                    </Box>
                  ))}
                </Flex>
              ) : (
                <Flex direction="column" gap={3}>
                  {(ejemplosBox.ejemplos ?? []).map((ej, i) => (
                    <Box key={i} px={{ base: 4, md: 5 }} py={3} borderRadius="xl"
                         bg="rgba(255,251,243,0.72)" border={`1px solid ${TINTA}33`}
                         sx={{ backdropFilter: "blur(4px)" }}>
                      <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontStyle="italic" lineHeight="1.7">
                        «{ej}»
                      </Text>
                    </Box>
                  ))}
                </Flex>
              )}
              </>)}

              {/* ── El curso de acceso libre (si esta página lo tiene) ── */}
              {curso && (
                <>
                  <Box h="1px" w="55%" maxW="220px" mx="auto" my={6} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />
                  <Text color={TINTA} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" textAlign="center" lineHeight="1.3"
                        mb={4} style={{ textShadow: INK_SHADOW }}>
                    {t("metodo.ayuda.orientacionLibre")}
                  </Text>
                  <Box borderRadius="2xl" overflow="hidden" boxShadow="0 24px 60px rgba(0,0,0,0.35)">
                    <CursoCardDetalle curso={curso} color={neuropsicologiaTxt} bgColor={neuropsicologiaBg} nom={neuropsicologiaNom} />
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>
      )}

      {/* Popup «Orientación» de la página inicio → curso de acceso libre */}
      {cursoOpen && (
        <Box position="fixed" inset={0} zIndex={2300} display="flex" alignItems="center" justifyContent="center"
             px={{ base: 4, md: 10 }} py={{ base: 6, md: 10 }} bg="rgba(0,0,0,0.82)"
             sx={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
             onClick={() => setCursoOpen(false)} fontFamily="'EB Garamond', serif" overflowY="auto">
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} position="relative" w="100%" maxW="460px" my="auto">
            <Flex align="center" justify="space-between" gap={3} mb={4}>
              <Text color={PAPEL} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" letterSpacing="0.03em"
                    style={{ textShadow: `0 1px 3px rgba(0,0,0,0.5), 0 0 16px rgba(255,251,243,0.35)` }}>
                {t("metodo.ayuda.orientacionLibre")}
              </Text>
              <Box as="button" onClick={() => setCursoOpen(false)}
                   w="36px" h="36px" borderRadius="full" flexShrink={0}
                   bg="rgba(255,251,243,0.85)" border={`1px solid ${TINTA}44`} color={TINTA}
                   display="flex" alignItems="center" justifyContent="center" fontSize="lg" cursor="pointer"
                   _hover={{ bg: "#fff" }}>✕</Box>
            </Flex>
            {curso ? (
              // Envoltura con overflow:hidden → recorta los brillos blancos/turquesa
              // propios de la tarjeta (pensados para la página teal) que sobre el
              // fondo oscuro del popup dejaban marcas raras. Sombra limpia propia.
              <Box borderRadius="2xl" overflow="hidden" boxShadow="0 24px 60px rgba(0,0,0,0.5)">
                <CursoCardDetalle curso={curso} color={neuropsicologiaTxt} bgColor={neuropsicologiaBg} nom={neuropsicologiaNom} />
              </Box>
            ) : (
              <Text color={PAPEL} fontStyle="italic" opacity={0.85}>
                {t("metodo.ayuda.cursoPronto")}
              </Text>
            )}
          </Box>
        </Box>
      )}

      {/* Popup «Orientación» de Regulación → «Antes de empezar» (pasos numerados)
          + el cuidado («Cuídate aquí»). Antes era un box fijo en la página. */}
      {preparacionOpen && (
        <Box position="fixed" inset={0} zIndex={2300} display="flex" alignItems="center" justifyContent="center"
             px={{ base: 4, md: 10 }} py={{ base: 6, md: 10 }} bg="rgba(0,0,0,0.82)"
             sx={{ backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
             onClick={() => setPreparacionOpen(false)} fontFamily="'EB Garamond', serif" overflowY="auto">
          <Box onClick={(e: React.MouseEvent) => e.stopPropagation()} position="relative" w="100%" maxW="520px" my="auto"
               borderRadius="2xl" overflow="hidden" boxShadow={`0 30px 80px rgba(40,18,4,0.55)`}>
            <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
            <Box position="relative" zIndex={1} px={{ base: 6, md: 10 }} py={{ base: 9, md: 12 }}
                 maxH={{ base: "calc(100dvh - 64px)", md: "calc(100vh - 96px)" }} overflowY="auto"
                 sx={SCROLL_ACUARELA}>
              <Box as="button" onClick={() => setPreparacionOpen(false)} position="absolute" top={3} right={3} zIndex={2}
                   w="34px" h="34px" borderRadius="full" bg="rgba(255,251,243,0.7)" border={`1px solid ${TINTA}44`}
                   color={TINTA} display="flex" alignItems="center" justifyContent="center" fontSize="md" cursor="pointer"
                   _hover={{ bg: "rgba(255,251,243,0.95)", borderColor: TINTA }}>✕</Box>
              <Text color={TINTA} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" textAlign="center" lineHeight="1.3"
                    pr={6} style={{ textShadow: INK_SHADOW }}>
                {regulacion.preparacion.titulo}
              </Text>
              <Box h="1px" w="55%" maxW="220px" mx="auto" my={5} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />

              {/* «¿Qué es esto?» (era el botón Ejemplo, hoy unificado aquí). */}
              {secEjemplo && (
                <>
                  <Text color={TINTA} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" textAlign="center"
                        style={{ textShadow: INK_SHADOW }}>
                    {secEjemplo.titulo}
                  </Text>
                  <Flex direction="column" gap={3} mt={3} mb={5}>
                    {secEjemplo.cuerpo.map((p, i) => (
                      <Text key={i} color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7"
                            style={{ textShadow: INK_SHADOW }}>
                        {p}
                      </Text>
                    ))}
                  </Flex>
                  <Box h="1px" w="55%" maxW="220px" mx="auto" mb={5} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />
                </>
              )}
              <Flex direction="column" gap={{ base: 3, md: 3.5 }}>
                {regulacion.preparacion.pasos.map((p, i) => (
                  <Flex key={i} align="flex-start" gap={3}>
                    <Box flexShrink={0} w="26px" h="26px" borderRadius="full" bg={TINTA} color={PAPEL}
                         display="flex" alignItems="center" justifyContent="center" fontSize="sm" fontWeight="700" mt="2px"
                         style={{ boxShadow: `0 1px 6px ${neuropsicologiaBg}` }}>
                      {i + 1}
                    </Box>
                    <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                      {p}
                    </Text>
                  </Flex>
                ))}
              </Flex>

              {/* Cuidado (antes «Cuídate aquí», popup propio de Orientación) */}
              {contenido.orientacion && (
                <>
                  <Box h="1px" w="55%" maxW="220px" mx="auto" my={6} bgGradient={`linear(to-r, transparent, ${TINTA}66, transparent)`} />
                  <Text color={TINTA} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" textAlign="center"
                        style={{ textShadow: INK_SHADOW }}>
                    {contenido.orientacion.titulo}
                  </Text>
                  <Flex direction="column" gap={3} mt={4}>
                    {contenido.orientacion.cuerpo.map((p, i) => (
                      <Text key={i} color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7"
                            style={{ textShadow: INK_SHADOW }}>
                        {p}
                      </Text>
                    ))}
                  </Flex>
                </>
              )}
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}

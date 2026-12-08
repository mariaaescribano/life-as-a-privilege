import React from "react";
import {
  Modal,
  ModalContent,
  ModalOverlay,
} from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import { useComic } from "../../i18n/comics";
import type { Vineta } from "./ComicViewer";

// Datos del cómic del Inicio de Todo. Lo único que cambia respecto a los
// otros cómics son las viñetas (foto + texto). El frontend del cómic
// (layout, animaciones, navegación) es el mismo en todos: ComicViewer.

// Se exporta para reutilizarlo como intro de Astrología (cómic del Origen «según
// la espiritualidad») sin duplicar el contenido.
export const ORIGEN_ESPIRITUALIDAD: Vineta[] = [
  {
    src: "/viñetas/comicInicio/viñeta1.webp",
    paragraphs: [
      "Al principio existía lo infinito.",
      "Luz y sombra, lo femenino y lo masculino: todo unido en una misma fusión. Todos eran Uno y el Uno lo era todo.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta2.webp",
    paragraphs: [
      "Un día, el infinito, Dios, quiso experimentar qué se siente al recibir su propio Amor.",
      "Y, para poder experimentarlo, tuvo que manifestarse en dos.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta3.webp",
    paragraphs: [
      "Así nacieron la vasija que sostiene y la luz que se entrega.",
      "Yang (en el Taoísmo), Purusha (en el Hinduismo), Or (en la Cábala): el principio que porta y entrega la luz y la consciencia.",
      "Yin (en el Taoísmo), Prakriti (en el Hinduismo), Kli (en la Cábala): la energía que recibe, contiene y transforma para manifestar.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta4.webp",
    paragraphs: [
      "Pero lo infinito quería experimentar todavía más. Quería conocerse desde todos los puntos de vista que fuera capaz de imaginar.",
      "Y, dentro de los límites que se había impuesto, comenzó a expandirse.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta5.webp",
    paragraphs: [
      "Y entonces llegó la gran expansión: el Big Bang.",
      "La ciencia sitúa este acontecimiento hace aproximadamente 13.800 millones de años.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta6.webp",
    paragraphs: [
      "En los primeros instantes, el Universo comenzó a expandirse y a enfriarse. La energía dio lugar a las primeras partículas y, con el tiempo, a la materia.",
      "Desde una perspectiva espiritual, podemos entender aquella separación como el primer gran dolor.",
      "Quizá todas nuestras heridas sean, de alguna manera, un recuerdo de esa separación.",
      "El rechazo: «Debe haber algo malo en mí; por eso me han expulsado».",
      "El abandono: «No soy suficiente; por eso todos se van».",
      "Y, sin embargo, a pesar del dolor, el Uno quiso experimentar el Amor y encontrar el camino de vuelta hacia sí mismo.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta7.webp",
    paragraphs: [
      "La materia comenzó a agruparse. Así nacieron las primeras estrellas.",
      "En su interior, mediante procesos nucleares, se fueron formando nuevos elementos: carbono, oxígeno y muchos otros ingredientes de los que hoy estamos hechos.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta8.webp",
    paragraphs: [
      "Las estrellas llegaron al final de sus vidas y liberaron al espacio parte de los elementos que habían creado.",
      "De ese polvo estelar nacieron nuevas estrellas, planetas y, mucho más tarde, nosotros.",
      "El hierro de tu sangre se formó en el interior de estrellas. Esto no es una metáfora.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta9.webp",
    paragraphs: [
      "Ese polvo estelar se reunió para formar planetas. Uno de ellos fue la Tierra, donde se dieron las condiciones necesarias para que surgiera la vida.",
      "A lo largo de la historia, distintas culturas han explicado el mundo a través de los elementos.",
      "Tierra, agua, fuego y aire; y, en algunas tradiciones, también el éter o la energía. Diferentes formas de hablar de las fuerzas que participan en la creación de la vida.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta10.webp",
    paragraphs: [
      "La materia siguió organizándose hasta que, en nuestro planeta, surgieron las primeras formas de vida. La vida aprendió a reproducirse, transformarse y expandirse.",
      "Eso somos: polvo de estrellas. Una expresión del Universo que, de alguna manera, ha llegado a reconocerse a sí misma.",
      "Los átomos que forman tu cuerpo tienen una historia que comenzó mucho antes de que tú nacieras.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta11.webp",
    paragraphs: [
      "Todo lo que ves es, desde esta perspectiva espiritual, una manifestación distinta de Dios.",
      "Tú también formas parte de lo divino, pero quizá lo hayas olvidado.",
      "La Cábala habla del exilio de la chispa: la luz que ha olvidado de dónde viene.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta12.webp",
    paragraphs: [
      "No estás aquí por casualidad ni como castigo. No has sido abandonado ni expulsado.",
      "Estás aquí para recordar que eres una manifestación de Dios y que estás formado por Amor.",
      "En ese camino atravesarás circunstancias difíciles y dolorosas. No porque tengas que sufrir para merecer el Amor, sino porque esas experiencias pueden mostrarte dónde están tus heridas.",
      "El propósito es reconocerlas, comprenderlas y comenzar a sanarlas.",
    ],
  },
  {
    src: "/viñetas/comicInicio/viñeta13.webp",
    paragraphs: [
      "En el instante exacto en que naciste, el cielo tenía una configuración única.",
      "Esa es tu carta natal.",
      "Desde la Astrología, podemos leerla como un mapa simbólico que nos habla de tus tendencias, tus desafíos y tu potencial. Una herramienta para comprender tu camino y recordar el Hogar.",
    ],
  },
];

interface ComicUniversoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ComicUniversoModal({ isOpen, onClose }: ComicUniversoModalProps) {
  // El texto en el idioma activo; las fotos y el orden los manda el español.
  const vinetas = useComic("origen-espiritualidad", ORIGEN_ESPIRITUALIDAD);
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="outside">
      <ModalOverlay bg="rgba(0,0,0,0.95)" sx={{ backdropFilter: "blur(24px)" }} />
      <ModalContent
        bg="transparent"
        border="none"
        borderRadius="0"
        boxShadow="none"
        m={0}
        fontFamily="'EB Garamond', serif"
        minH="100dvh"
      >
        {/* key={isOpen}: al reabrir el modal, ComicViewer se remonta y
            empieza desde la viñeta 1 con estado limpio. */}
        <ComicViewer key={String(isOpen)} vinetas={vinetas} onClose={onClose} />
      </ModalContent>
    </Modal>
  );
}

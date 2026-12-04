import React from "react";
import {
  Modal,
  ModalContent,
  ModalOverlay,
} from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import type { Vineta } from "./ComicViewer";
import { useComic } from "../../i18n/comics";
import { fisiologiaBg, fisiologiaTxt } from "../../GlobalVariables";

// Cómic del Origen «según la ciencia». Usa el mismo frontend (ComicViewer) que
// el resto de cómics, en modo disciplina con el fondo de Fisiología. Se exporta
// para reutilizarlo en la galería de Ilustraciones.
export const ORIGEN_CIENCIA: Vineta[] = [
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio1.webp",
    paragraphs: [
      "Hace unos 13.800 millones de años comenzó la expansión del universo.",
      "En sus primeros instantes, el universo era extremadamente caliente y denso.",
      "Con el Big Bang comenzó la expansión del espacio y, a medida que el universo se enfriaba, fueron apareciendo las primeras partículas y, posteriormente, los primeros átomos.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio2.webp",
    paragraphs: [
      "La gravedad fue reuniendo la materia.",
      "Con el paso del tiempo, el gas comenzó a agruparse formando las primeras estrellas.",
      "En su interior, mediante procesos de fusión nuclear, se formaron elementos como el carbono, el oxígeno y otros elementos fundamentales para la vida.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio3.webp",
    paragraphs: [
      "Las estrellas también tienen un final.",
      "Cuando algunas estrellas llegan al final de su vida, liberan parte de los elementos que han formado al espacio.",
      "Otros elementos se originan en acontecimientos cósmicos extraordinarios, como las explosiones de supernovas y las colisiones de estrellas de neutrones.",
      "Ese material enriqueció el universo y permitió la formación de nuevas generaciones de estrellas y planetas.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio4.webp",
    paragraphs: [
      "Uno de esos sistemas fue nuestro sistema solar.",
      "Hace unos 4.600 millones de años, una nube de gas y polvo comenzó a concentrarse por efecto de la gravedad.",
      "Alrededor del Sol recién formado, el material restante fue agrupándose hasta dar origen a los planetas, entre ellos la Tierra.",
      "Durante millones de años, nuestro planeta fue transformándose hasta reunir condiciones que permitieron la aparición de la vida.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio5.webp",
    paragraphs: [
      "Los átomos se combinaron formando moléculas.",
      "En la Tierra primitiva surgieron procesos químicos que, a lo largo de una historia todavía estudiada por la ciencia, dieron lugar a los primeros sistemas vivos.",
      "Con el paso de miles de millones de años, la evolución biológica dio origen a una enorme diversidad de organismos, desde las primeras formas de vida hasta los seres vivos que conocemos hoy.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio6.webp",
    paragraphs: [
      "En la naturaleza, la materia se transforma continuamente.",
      "Los átomos circulan entre el aire, el agua, el suelo y los seres vivos mediante ciclos naturales como los del carbono, el nitrógeno y el oxígeno.",
      "Cuando un organismo muere, sus componentes también participan en estos procesos de transformación y reciclaje.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio7.webp",
    paragraphs: [
      "Los átomos que forman tu cuerpo tienen una historia mucho más antigua que tú.",
      "Muchos de los elementos químicos que te componen se formaron en estrellas y otros acontecimientos cósmicos anteriores al nacimiento del Sol.",
      "Antes de formar parte de ti, esos átomos pudieron encontrarse en el agua, el suelo, las plantas o en otros seres vivos.",
      "Hoy forman parte de tu cuerpo. Y algún día volverán a formar parte de otros procesos naturales.",
    ],
  },
  {
    src: "/viñetas/comicInicioSegunCiencia/inicio8.webp",
    paragraphs: [
      "No somos algo separado del universo.",
      "Estamos hechos de la misma materia que las estrellas, los planetas y todo lo que nos rodea.",
      "Somos una parte de ese universo que, a través de la vida y de la conciencia, ha llegado a observarse y preguntarse por sí mismo.",
      "Somos polvo de estrellas, pero también somos vida.",
    ],
  },
];

interface ComicCienciaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ComicCienciaModal({ isOpen, onClose }: ComicCienciaModalProps) {
  const vinetas = useComic("origen-ciencia", ORIGEN_CIENCIA);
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
        <ComicViewer
          key={String(isOpen)}
          vinetas={vinetas}
          onClose={onClose}
          themeColor={fisiologiaTxt}
          textColor={fisiologiaTxt}
          disciplinaBgImage="/img/fondos/fisio.webp"
          disciplinaBgColor={fisiologiaBg}
        />
      </ModalContent>
    </Modal>
  );
}

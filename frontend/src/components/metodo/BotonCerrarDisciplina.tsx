import React from "react";
import { IconButton, Box } from "@chakra-ui/react";
import { useT } from "../../i18n";
import { useLocation } from "react-router-dom";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import { ADMIN_DISCIPLINAS, disciplinaByKey, type AdminDisciplina } from "../../data/adminDisciplinas";
import { disciplinaBgImg } from "../global/DisciplinaBgLayer";

// La X y la píldora «Destino →» que va a su izquierda comparten SIEMPRE la misma superficie, y esa superficie
// es la de la disciplina donde estás: su foto con un velo de su color (el mismo velo que lleva la píldora) y
// borde y letra en el color del cómic. Nunca dorado. Dentro de los elementos de TCM, por ejemplo, va con el color
// del elemento. Al pasar el ratón solo cae una capa negra casi transparente.
export const FONDO_BOTON_CIERRE = "/img/fondos/psciologia.webp"; // último recurso (sin disciplina conocida)
export const COLOR_BOTON_CIERRE = FONDO_PAGINA_TURQUESA;

export interface SuperficieBoton { img: string; velo: string; color: string }
export interface OpcionesSuperficie { img?: string; bg?: string; color?: string; velo?: string }

const PALABRA_DISC = /(astrologia|psicologia|fisiologia|nutricion|ayurveda|medicinachina|tcm|cabala|cultura)/;

/** La superficie de los botones de arriba de un cómic: lo que se pasa manda; lo que falta se saca de la disciplina
 *  (por su color de fondo, o por la ruta en la que estamos). */
export function useSuperficieBoton(o: OpcionesSuperficie = {}): SuperficieBoton {
  const { pathname } = useLocation();
  const palabra = pathname.toLowerCase().match(PALABRA_DISC)?.[1];
  const porRuta = palabra ? disciplinaByKey(palabra === "medicinachina" ? "tcm" : palabra) : undefined;
  const porBg: AdminDisciplina | undefined = o.bg ? ADMIN_DISCIPLINAS.find((d) => d.bg.toLowerCase() === o.bg!.toLowerCase()) : undefined;
  const disc = porBg ?? porRuta;
  const img = o.img ?? (disc ? (disciplinaBgImg(disc.nombre) ?? (disc.key === "astrologia" ? "/img/fondos/astrologia-marmol.webp" : undefined)) : undefined) ?? FONDO_BOTON_CIERRE;
  const bg = o.bg ?? disc?.bg;
  return {
    img,
    velo: o.velo ?? (bg ? `${bg}b3` : "rgba(0,0,0,0.5)"),
    color: o.color ?? disc?.txt ?? COLOR_BOTON_CIERRE,
  };
}

const X = "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z";

// ─────────────────────────────────────────────────────────────────────────
// BotonCerrarDisciplina — LA X redonda de los popups de Fisiología y Nutrición.
//
//   · fondo  →  la acuarela de la disciplina (`bg` = su <disc>Bg)
//   · borde y X  →  `txt` (su <disc>Txt)
//
// Va fija arriba a la derecha; con `flotante={false}` se pinta en el flujo.
// ─────────────────────────────────────────────────────────────────────────
export function BotonCerrarDisciplina({
  onClose,
  bg,
  txt: txtProp,
  zIndex = 12,
  flotante = true,
  absoluta = false,
  igualQuePildora,
}: {
  onClose: (e: React.MouseEvent) => void;
  /** Color de fondo y de letra de la disciplina (si no se pasan, se sacan de la ruta). */
  bg?: string;
  txt?: string;
  zIndex?: number;
  flotante?: boolean;
  /** Dentro de un contenedor `relative` (esquina superior derecha de una caja). */
  absoluta?: boolean;
  /** La misma superficie que la píldora de ComicPasoModal: su foto, su velo y su color (borde y X). */
  igualQuePildora?: OpcionesSuperficie;
}) {
  const t = useT();
  const sup = useSuperficieBoton({ bg, color: txtProp, ...igualQuePildora });
  const txt = sup.color;
  return (
    <IconButton
      aria-label={t("comun.cerrar")}
      onClick={onClose}
      position={absoluta ? "absolute" : flotante ? "fixed" : "relative"}
      top={flotante || absoluta ? { base: 3, md: 5 } : undefined}
      right={flotante || absoluta ? { base: 3, md: 5 } : undefined}
      zIndex={zIndex}
      variant="unstyled"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      borderRadius="full"
      w={{ base: "42px", md: "48px" }}
      h={{ base: "42px", md: "48px" }}
      minW={{ base: "42px", md: "48px" }}
      overflow="hidden"
      bg="transparent"
      backgroundImage={`url('${sup.img}')`}
      backgroundSize="cover"
      backgroundPosition="center"
      border={`2px solid ${txt}`}
      boxShadow={`0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)`}
      // Siempre igual: sin crecer ni cambiar la luz al pasar el ratón o pulsar.
      // La foto de atrás no cambia nunca: al pasar el ratón solo cae una capa negra muy ligera.
      _before={{ content: '""', position: "absolute", inset: 0, borderRadius: "full", bg: sup.velo, pointerEvents: "none" }}
      _after={{ content: '""', position: "absolute", inset: 0, borderRadius: "full", bg: "transparent", pointerEvents: "none", transition: "background 0.15s ease" }}
      _hover={{ _after: { bg: "rgba(0,0,0,0.12)" } }}
      _focus={{ boxShadow: `0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)` }}
      _focusVisible={{ boxShadow: `0 0 0 2px ${txt}` }}
      icon={
        <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="24px" h="24px" fill={txt} position="relative" zIndex={1}>
          <path d={X} />
        </Box>
      }
    />
  );
}

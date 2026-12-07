import React from "react";
import { IconButton, Box } from "@chakra-ui/react";
import { useT } from "../../i18n";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";

// UNA sola superficie para TODAS las X (y las píldoras «Destino →»), sea la disciplina que sea: la misma acuarela,
// borde y raya en chocolate, y al pasar el ratón solo cae una capa negra casi transparente. Nada depende de la disciplina.
export const FONDO_BOTON_CIERRE = "/img/fondos/psciologia.webp";
export const COLOR_BOTON_CIERRE = FONDO_PAGINA_TURQUESA;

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
  zIndex = 12,
  flotante = true,
  absoluta = false,
}: {
  onClose: (e: React.MouseEvent) => void;
  /** Ya no se usan (la X es igual en todas las disciplinas); se aceptan para no tocar a quien la llama. */
  bg?: string;
  txt?: string;
  zIndex?: number;
  flotante?: boolean;
  /** Dentro de un contenedor `relative` (esquina superior derecha de una caja). */
  absoluta?: boolean;
}) {
  const t = useT();
  const txt = COLOR_BOTON_CIERRE;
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
      bg="#F4BA6F"
      backgroundImage={`url('${FONDO_BOTON_CIERRE}')`}
      backgroundSize="cover"
      backgroundPosition="center"
      border={`2px solid ${txt}`}
      boxShadow={`0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)`}
      // Siempre igual: sin crecer ni cambiar la luz al pasar el ratón o pulsar.
      // La foto de atrás no cambia nunca: al pasar el ratón solo cae una capa negra muy ligera.
      _after={{ content: '""', position: "absolute", inset: 0, borderRadius: "full", bg: "transparent", pointerEvents: "none", transition: "background 0.15s ease" }}
      _hover={{ _after: { bg: "rgba(0,0,0,0.12)" } }}
      _focus={{ boxShadow: `0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)` }}
      _focusVisible={{ boxShadow: `0 0 0 2px ${txt}` }}
      icon={
        <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="24px" h="24px" fill={txt}>
          <path d={X} />
        </Box>
      }
    />
  );
}

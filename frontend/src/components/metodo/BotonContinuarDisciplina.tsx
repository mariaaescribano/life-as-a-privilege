import React from "react";
import { Box } from "@chakra-ui/react";
import { useSuperficieBoton } from "./BotonCerrarDisciplina";
import { FlechaBonita } from "../global/FlechaBonita";

// ─────────────────────────────────────────────────────────────────────────
// BotonContinuarDisciplina — la píldora «Destino →» que va a la IZQUIERDA de la X de los cómics
// inmersivos. Exactamente la MISMA superficie que la X (BotonCerrarDisciplina): la foto de la
// disciplina con el velo de su color, borde de 2px y letra en su Txt. SIN cambio al pasar el
// ratón (nada de crecer ni de engordar el borde): siempre igual.
// En móvil, solo la flecha.
// ─────────────────────────────────────────────────────────────────────────
export function BotonContinuarDisciplina({
  onClick, children, zIndex = 11, bg, txt: txtProp, img,
}: {
  onClick: () => void;
  /** Color de fondo y de letra de la disciplina, y su foto (si no se pasan, salen de la ruta). */
  bg?: string;
  txt?: string;
  img?: string;
  children?: React.ReactNode;
  zIndex?: number;
}) {
  const sup = useSuperficieBoton({ bg, color: txtProp, img });
  const txt = sup.color;
  return (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      position="fixed"
      top={{ base: 3, md: 5 }}
      right={{ base: "74px", md: "90px" }}
      zIndex={zIndex}
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      gap={2}
      h={{ base: "42px", md: "48px" }}
      px={{ base: 3, md: 6 }}
      borderRadius="full"
      bg="transparent"
      overflow="hidden"
      backgroundImage={`url('${sup.img}')`}
      backgroundSize="cover"
      backgroundPosition="center"
      border={`2px solid ${txt}`}
      color={txt}
      fontFamily="'EB Garamond', serif"
      fontWeight="700"
      fontSize={{ base: "xs", md: "sm" }}
      letterSpacing="0.04em"
      whiteSpace="nowrap"
      cursor="pointer"
      boxShadow={`0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)`}
      _before={{ content: '""', position: "absolute", inset: 0, borderRadius: "full", bg: sup.velo, pointerEvents: "none" }}
      _after={{ content: '""', position: "absolute", inset: 0, borderRadius: "full", bg: "transparent", pointerEvents: "none", transition: "background 0.15s ease" }}
      _hover={{ _after: { bg: "rgba(0,0,0,0.12)" } }}
      _focus={{ boxShadow: `0 0 12px ${txt}55, 0 2px 10px rgba(0,0,0,0.4)` }}
      _focusVisible={{ boxShadow: `0 0 0 2px ${txt}` }}
    >
      {children != null && <Box as="span" position="relative" zIndex={1} display={{ base: "none", md: "inline" }}>{children}</Box>}
      <Box as="span" position="relative" zIndex={1} display="inline-flex"><FlechaBonita size={{ base: "30px", md: "24px" }} /></Box>
    </Box>
  );
}

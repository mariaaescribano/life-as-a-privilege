import React, { useRef } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { useInView } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MandalaTinte } from "./MandalaTinte";
import { focoBlanco } from "./foco";
import { useT } from "../../i18n";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";

/**
 * El botón «Reserva tu primera sesión gratuita», UNO SOLO para toda la web: mármol chocolate de fondo con un blur
 * suave encima (se sigue viendo el mármol), letra y mandala en beige, y una luz que lo recorre en cuanto aparece
 * en pantalla (y cada pocos segundos después). `retraso` = segundos hasta la primera pasada: que coincida con el
 * momento en que su Reveal termina de entrar.
 */
const BEIGE = "#F0DCC0";

const BotonCita = ({ retraso = 1.2, mt }: { retraso?: number; mt?: object | string | number }) => {
  const navigate = useNavigate();
  const t = useT();
  const ref = useRef<HTMLButtonElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.6 });

  return (
    <Flex
      ref={ref}
      as="button"
      type="button"
      onClick={() => navigate("/reservar-cita")}
      align="center"
      justify="center"
      gap={{ base: 4, md: 6 }}
      mt={mt}
      px={{ base: 6, md: 10 }}
      py="14px"
      maxW="100%"
      borderRadius={{ base: "40px", md: "full" }}
      bgImage="url('/img/fondos/marmol-chocolate.webp')"
      bgSize="cover"
      bgPosition="center"
      overflow="hidden"
      isolation="isolate"
      position="relative"
      border={`1.5px solid ${FONDO_PAGINA_TURQUESA}`}
      color={BEIGE}
      fontFamily="'EB Garamond', serif"
      fontWeight="700"
      fontSize={{ base: "sm", md: "lg" }}
      letterSpacing={{ base: "0.1em", md: "0.16em" }}
      textTransform="uppercase"
      lineHeight="1.3"
      whiteSpace={{ base: "normal", md: "nowrap" }}
      cursor="pointer"
      transition="transform 0.3s cubic-bezier(0.22,1,0.36,1), filter 0.3s ease"
      _hover={{ transform: "translateY(-2px)", filter: "brightness(1.12)" }}
      _active={{ transform: "translateY(0) scale(0.99)" }}
      _focusVisible={focoBlanco}
    >
      {/* Blur suave sobre todo el botón (se ve un poco el mármol). */}
      <Box position="absolute" inset={0} zIndex={-2} bg="#32190C33" sx={{ backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)" }} aria-hidden="true" />
      {/* La luz que lo recorre: empieza al aparecer en pantalla y se repite. */}
      <Box
        position="absolute"
        top={0}
        bottom={0}
        left="-40%"
        w="32%"
        zIndex={-1}
        pointerEvents="none"
        aria-hidden="true"
        bg={`linear-gradient(105deg, transparent, ${BEIGE}66, transparent)`}
        sx={{
          "@keyframes citaLuz": { "0%": { left: "-40%" }, "35%, 100%": { left: "130%" } },
          animation: visto ? `citaLuz 5.5s ease-in-out ${retraso}s infinite` : "none",
          "@media (prefers-reduced-motion: reduce)": { animation: "none", display: "none" },
        }}
      />
      <MandalaTinte h="26px" color={BEIGE} />
      <Box as="span" textAlign={{ base: "left", md: "center" }} sx={{ textWrap: "balance" }}>{t("welcome.hero.pedirCita")}</Box>
    </Flex>
  );
};

export default BotonCita;

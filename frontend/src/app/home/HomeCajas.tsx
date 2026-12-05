import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Grid, Text, useBreakpointValue } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { Float, Reveal } from "../../components/global/Reveal";
import {
  astrologiaTxt,
  fisiologiaNom,
  FONDO_PAGINA_TURQUESA as T,
} from "../../GlobalVariables";
import { rutaCamino, type CaminoKey } from "../../data/camino";
import { useNombreDisciplina } from "../../i18n/nombreDisciplina";
import { useT } from "../../i18n";

/**
 * Lo que ve en su home la persona que se acompaña: CUATRO cajas, dos y dos (en móvil, una debajo de otra).
 *   · «Tu carta astral»: el cielo estrellado de Astrología, letra clara.
 *   · «Tu línea de vida»: el mármol de Psicología.
 *   · Cuerpo humano: el mármol rosa de Fisiología (abajo a la izquierda).
 *   · Filosofía: el mármol claro de Cultura (abajo a la derecha).
 * Cada una lleva al camino de su disciplina. Sobre mármol la letra es chocolate; sobre el cielo, la de Astrología.
 */
const ALTO = { base: "170px", md: "250px" };

// Vida DESPUÉS de la entrada: el mármol deriva tan despacio que solo se nota que está vivo,
// y un destello de luz cruza la caja al pasar el ratón.
const derivaMarmol = keyframes`
  0%, 100% { transform: scale(1.06) translate(0, 0); }
  50%      { transform: scale(1.12) translate(-1.2%, -1%); }
`;
const destello = keyframes`
  from { transform: translateX(-130%) skewX(-18deg); }
  to   { transform: translateX(330%) skewX(-18deg); }
`;
const SIN_MOVIMIENTO = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important" } };

const Caja = ({
  titulo, ruta, retraso, marmol, letra, indice, children,
}: {
  indice: number;
  titulo: string;
  ruta: string;
  retraso: number;
  marmol?: string;
  letra: string;
  children?: React.ReactNode;
}) => {
  const navigate = useNavigate();
  const dosColumnas = useBreakpointValue({ base: false, md: true });
  // En escritorio las de la izquierda entran desde la izquierda y las de la derecha desde la derecha.
  const direction = dosColumnas ? (indice % 2 === 0 ? "right" : "left") : "up";
  return (
    <Reveal direction={direction} distance={dosColumnas ? 60 : 26} scaleFrom={0.94} blur duration={1} delay={retraso} display="flex">
     <Float amplitude={4} duration={6 + indice * 0.7} delay={indice * 0.9} display="flex" flex="1">
      <Flex
        as="button"
        type="button"
        onClick={() => navigate(ruta)}
        position="relative"
        overflow="hidden"
        align="center"
        justify="center"
        flex="1"
        h={ALTO}
        px={{ base: 5, md: 8 }}
        borderRadius="3xl"
        border={`1.5px solid ${T}`}
        cursor="pointer"
        transition="transform 0.3s ease, box-shadow 0.3s ease"
        boxShadow={`0 0 18px #b08d3f26, 0 0 44px #b08d3f12`}
        _hover={{ transform: "translateY(-3px)", boxShadow: `0 0 24px #b08d3f40, 0 0 56px #b08d3f1f` }}
        _focusVisible={{ outline: `2px solid ${T}cc`, outlineOffset: "2px" }}
        role="group"
      >
        {marmol && (
          <Box
            position="absolute"
            inset={0}
            bgImage={`url('${marmol}')`}
            bgSize="cover"
            bgPosition="center"
            animation={`${derivaMarmol} ${18 + indice * 3}s ease-in-out infinite`}
            sx={SIN_MOVIMIENTO}
          />
        )}
        {children}
        {/* Destello que cruza la caja al pasar el ratón. */}
        <Box
          position="absolute"
          top={0}
          bottom={0}
          left={0}
          w="35%"
          pointerEvents="none"
          bg="linear-gradient(90deg, #ffffff00, #ffffff40, #ffffff00)"
          transform="translateX(-130%) skewX(-18deg)"
          _groupHover={{ animation: `${destello} 1.1s ease-out` }}
          sx={SIN_MOVIMIENTO}
        />
        <Text
          position="relative"
          zIndex={1}
          color={letra}
          fontSize={{ base: "2xl", md: "4xl" }}
          fontWeight="700"
          letterSpacing="0.1em"
          textTransform="uppercase"
          lineHeight="1.25"
          textAlign="center"
        >
          {titulo}
        </Text>
      </Flex>
     </Float>
    </Reveal>
  );
};

export default function HomeCajas() {
  const t = useT();
  const nombreDisciplina = useNombreDisciplina();
  const ir = (k: CaminoKey) => rutaCamino(k);

  return (
    <Grid
      templateColumns={{ base: "1fr", md: "1fr 1fr" }}
      gap={{ base: 5, md: 7 }}
      w="100%"
      maxW="1040px"
      mx="auto"
      px={{ base: 0, md: 4 }}
      fontFamily="'EB Garamond', serif"
    >
      <Caja titulo={t("home.cajas.astral")} ruta={ir("metodo")} retraso={0.3} indice={0} letra={astrologiaTxt} marmol="/img/fondos/astrologia-marmol.webp" />

      <Caja titulo={t("home.cajas.vida")} ruta={ir("psicologia")} retraso={0.45} indice={1} letra={T} marmol="/img/fondos/psciologia-marmol.webp" />

      <Caja titulo={nombreDisciplina(fisiologiaNom)} ruta={ir("fisiologia")} retraso={0.6} indice={2} letra={T} marmol="/img/fondos/fisio-marmol-rosa.webp" />

      <Caja titulo={t("header.filosofia")} ruta={ir("cultura")} retraso={0.75} indice={3} letra={T} marmol="/img/fondos/filosofia-marmol-claro.webp" />
    </Grid>
  );
}

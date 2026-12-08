import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Grid, Text, useBreakpointValue } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { Reveal } from "../../components/global/Reveal";
import {
  astrologiaTxt,
  // fisiologiaNom,   // Fisiología aparcada en el home
  FONDO_PAGINA_TURQUESA as T,
} from "../../GlobalVariables";
import { rutaCamino, type CaminoKey } from "../../data/camino";
// import { useNombreDisciplina } from "../../i18n/nombreDisciplina";   // (Fisiología aparcada)
import { CAMINO_ASTRO_CURSOS } from "../../hooks/useRutaCursosAstro";
import { useT } from "../../i18n";

/**
 * Lo que ve en su home la persona que se acompaña: DOS cajas en una línea horizontal (en móvil, una debajo de otra).
 *   · «Tu carta astral»: el cielo estrellado de Astrología, letra clara.
 *   · «Tu línea de vida»: el mármol de Psicología.
 *   · (Cuerpo humano / Fisiología: aparcada por ahora.)
 * Cada una lleva al camino de su disciplina. Sobre mármol la letra es chocolate; sobre el cielo, la de Astrología.
 */
const ALTO = { base: "170px", md: "250px" };

// Las fotos van QUIETAS (sin flotar ni derivar); solo un destello de luz cruza la caja al pasar el ratón.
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
  // En escritorio la de la izquierda entra desde la izquierda, la de la derecha desde la derecha y la del medio desde abajo.
  const direction = dosColumnas && indice < 2 ? (indice === 0 ? "right" : "left") : "up";
  return (
    <Reveal direction={direction} distance={dosColumnas ? 60 : 26} scaleFrom={0.94} blur duration={1} delay={retraso} display="flex">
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
        transition="box-shadow 0.3s ease"
        boxShadow={`0 0 18px #b08d3f26, 0 0 44px #b08d3f12`}
        _hover={{ boxShadow: `0 0 24px #b08d3f40, 0 0 56px #b08d3f1f` }}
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
    </Reveal>
  );
};

export default function HomeCajas() {
  const t = useT();
  // const nombreDisciplina = useNombreDisciplina();
  const ir = (k: CaminoKey) => rutaCamino(k);

  return (
    <Grid
      templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
      gap={{ base: 5, md: 7 }}
      w="100%"
      maxW="1040px"
      mx="auto"
      px={{ base: 0, md: 4 }}
      fontFamily="'EB Garamond', serif"
    >
      <Caja titulo={t("home.cajas.astral")} ruta={ir("metodo")} retraso={0.3} indice={0} letra={astrologiaTxt} marmol="/img/fondos/astrologia-marmol.webp" />

      <Caja titulo={t("home.cajas.vida")} ruta="/linea-de-vida" retraso={0.45} indice={1} letra={T} marmol="/img/fondos/psciologia-marmol.webp" />

      {/* Fisiología, aparcada por ahora (dic-2026):
      <Caja titulo={nombreDisciplina(fisiologiaNom)} ruta={ir("fisiologia")} retraso={0.6} indice={2} letra={T} marmol="/img/fondos/fisio-marmol-rosa.webp" /> */}
    </Grid>
  );
}

/** Astrología, al final de la home (debajo de las ocho disciplinas), a todo el ancho de las cajas de arriba,
 *  con su camino especial (EMPEZAR → Historia → Explicaciones → Cursos). */
export function HomeCajaAstrologia() {
  const t = useT();
  return (
    <Box w="100%" maxW="1040px" mx="auto" px={{ base: 0, md: 4 }} mb={{ base: 12, md: 16 }} display="flex" flexDirection="column" fontFamily="'EB Garamond', serif">
      <Caja titulo={t("disciplina.astrologia")} ruta={CAMINO_ASTRO_CURSOS} retraso={0.2} indice={2} letra={astrologiaTxt} marmol="/img/fondos/astrologia-marmol.webp" />
    </Box>
  );
}

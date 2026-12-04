import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Reveal } from "../../components/global/Reveal";
import { SpaceBg } from "../../components/metodo/SpaceBg";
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

const Caja = ({
  titulo, ruta, retraso, marmol, letra, children,
}: {
  titulo: string;
  ruta: string;
  retraso: number;
  marmol?: string;
  letra: string;
  children?: React.ReactNode;
}) => {
  const navigate = useNavigate();
  return (
    <Reveal direction="up" distance={22} duration={0.8} delay={retraso} display="flex">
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
            transition="transform 1.2s cubic-bezier(0.22,1,0.36,1)"
            _groupHover={{ transform: "scale(1.06)" }}
          />
        )}
        {children}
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
      <Caja titulo={t("home.cajas.astral")} ruta={ir("metodo")} retraso={0.3} letra={astrologiaTxt}>
        {/* El cielo de Astrología. */}
        <Box position="absolute" inset={0} borderRadius="inherit" overflow="hidden">
          <SpaceBg overlay="rgba(8,13,30,0.25)" escala={0.45} />
        </Box>
      </Caja>

      <Caja titulo={t("home.cajas.vida")} ruta={ir("psicologia")} retraso={0.45} letra={T} marmol="/img/fondos/psciologia-marmol.webp" />

      <Caja titulo={nombreDisciplina(fisiologiaNom)} ruta={ir("fisiologia")} retraso={0.6} letra={T} marmol="/img/fondos/fisio-marmol-rosa.webp" />

      <Caja titulo={t("header.filosofia")} ruta={ir("cultura")} retraso={0.75} letra={T} marmol="/img/fondos/filosofia-marmol-claro.webp" />
    </Grid>
  );
}

import React, { useEffect, useState } from "react";
import { keyframes } from "@emotion/react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { Reveal } from "../global/Reveal";
import { API_URL, FONDO_PAGINA_TURQUESA as T } from "../../GlobalVariables";
import type { Opinion } from "../../dtos/opinion.type";
import { useT } from "../../i18n";
import { focoBlanco } from "../global/foco";
import BandaFoto from "../global/BandaFoto";
import { LifeLoader } from "../metodo/comicLoaders";

/**
 * Las experiencias de las personas (TODAS las opiniones publicadas), debajo de las cuatro fotos de la portada.
 * Se ven de una en una, en una tarjeta de borde turquesa oscuro y sin fondo; las flechas van debajo, con el
 * contador «1/15» en medio.
 * Sin opiniones publicadas no se pinta nada.
 */
const fundido = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Flecha = ({ dir, onClick, label }: { dir: "izq" | "dcha"; onClick: () => void; label: string }) => (
  <Box
    as="button"
    type="button"
    onClick={onClick}
    aria-label={label}
    display="flex"
    alignItems="center"
    justifyContent="center"
    w="42px"
    h="42px"
    flexShrink={0}
    borderRadius="full"
    border={`1.5px solid ${T}`}
    bg="transparent"
    cursor="pointer"
    transition="background 0.25s ease"
    _hover={{ bg: `${T}14` }}
    _focusVisible={focoBlanco}
  >
    <Box as="svg" viewBox="0 0 24 24" w="18px" h="18px" fill="none" stroke={T} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === "izq" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </Box>
  </Box>
);

const WelcomeOpiniones = () => {
  const t = useT();
  const [opiniones, setOpiniones] = useState<Opinion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/opinion`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Opinion[]) => setOpiniones(Array.isArray(data) ? data : []))
      .catch(() => setOpiniones([]))
      .finally(() => setCargando(false));
  }, []);

  // Mientras llegan: la flor pequeña y debajo una frase en cursiva.
  if (cargando) {
    return (
      <Flex direction="column" align="center" gap={3} py={{ base: 10, md: 14 }}>
        <LifeLoader size="44px" />
        <Text color={T} fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={{ base: "md", md: "lg" }}>
          {t("opiniones.cargando")}
        </Text>
      </Flex>
    );
  }

  if (opiniones.length === 0) return null;

  const total = opiniones.length;
  const indice = Math.min(index, total - 1);
  const actual = opiniones[indice];
  const mover = (sentido: 1 | -1) => setIndex((i) => (i + sentido + total) % total);

  return (
    <Box w="100%">
      {/* Tercer apartado: con la foto de mármol de fondo. */}
      <BandaFoto>
      <Flex direction="column" align="center" maxW="1180px" mx="auto" px={{ base: 5, md: 10, lg: 16 }} gap={{ base: 6, md: 8 }}>
        <Reveal inView direction="up" distance={20} blur duration={1}>
          <Text color={T} fontFamily="'EB Garamond', serif" fontWeight="700" textAlign="center" fontSize={{ base: "md", md: "lg", lg: "xl" }} letterSpacing="0.04em">
            {t("opiniones.titulo")}
          </Text>
        </Reveal>

        <Reveal inView direction="up" distance={30} scaleFrom={0.97} duration={1.1} delay={0.15} w="100%">
          <Flex direction="column" align="center" gap={{ base: 5, md: 6 }} w="100%">
            {/* Una experiencia cada vez; key={indice} repite el fundido al cambiar. */}
            <Flex
              key={indice}
              direction="column"
              gap={4}
              w="100%"
              maxW="720px"
              px={{ base: 6, md: 10 }}
              py={{ base: 7, md: 10 }}
              borderRadius="2xl"
              bg="transparent"
              border={`1.5px solid ${T}55`}
              animation={`${fundido} 0.45s ease`}
            >
              <Text color={T} fontFamily="'EB Garamond', serif" fontSize={{ base: "md", md: "xl" }} lineHeight="1.65" fontStyle="italic">
                {actual.texto}
              </Text>
              <Box h="1px" w="64px" bgGradient={`linear(to-r, ${T}cc, ${T}00)`} />
              <Text color={T} fontFamily="'EB Garamond', serif" fontWeight="700" fontSize={{ base: "md", md: "lg" }} letterSpacing="0.06em">
                {actual.nombre}
              </Text>
            </Flex>

            {/* Flechas debajo y el contador 1/15 en medio. */}
            <Flex align="center" justify="center" gap={5}>
              <Flecha dir="izq" onClick={() => mover(-1)} label="‹" />
              <Text color={T} fontFamily="'EB Garamond', serif" fontWeight="700" fontSize={{ base: "md", md: "lg" }} letterSpacing="0.1em" minW="64px" textAlign="center">
                {indice + 1}/{total}
              </Text>
              <Flecha dir="dcha" onClick={() => mover(1)} label="›" />
            </Flex>
          </Flex>
        </Reveal>
      </Flex>
      </BandaFoto>
      <Box h={{ base: 8, md: 12 }} />
    </Box>
  );
};

export default WelcomeOpiniones;

import React, { useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import TituloSeccion from "../global/TituloSeccion";
import FotoViva from "../global/FotoViva";
import PalabrasVivas from "../global/PalabrasVivas";
import { focoBlanco } from "../global/foco";
import { CAMINO_LECTURA } from "../../data/astrologiaCamino";
import { FONDO_PAGINA_BEIGE as BEIGE } from "../../GlobalVariables";
import { useIdioma, useT } from "../../i18n";

/**
 * «El camino de tu lectura», sobre el mármol azul oscuro: título entre rayas y, debajo, la foto elegida en grande
 * (a la izquierda; arriba en móvil) con su frase, y el resto de fotos en pequeño (a la derecha; abajo en móvil).
 * Al pulsar una pequeña pasa a ser la grande. Datos en `data/astrologiaCamino.ts`.
 */
export default function CaminoLectura() {
  const t = useT();
  const { idioma } = useIdioma();
  const [sel, setSel] = useState(0);
  if (CAMINO_LECTURA.length === 0) return null;
  const en = idioma === "en";
  const actual = CAMINO_LECTURA[sel];
  const resto = CAMINO_LECTURA.map((p, i) => ({ p, i })).filter(({ i }) => i !== sel);

  return (
    <Flex direction="column" w="100%" maxW="1180px" mx="auto" gap={{ base: 8, md: 12 }} color={BEIGE} fontFamily="'EB Garamond', serif">
      <TituloSeccion color={BEIGE}>{t("astroCamino.titulo")}</TituloSeccion>

      <Flex direction={{ base: "column", md: "row" }} gap={{ base: 6, md: 10 }} align={{ base: "stretch", md: "flex-start" }}>
        {/* La elegida, en grande, con su frase. */}
        <Flex direction="column" flex="1" minW={0} gap={{ base: 4, md: 5 }} align="center">
          <FotoViva key={actual.foto} desde="centro" radio="16px" border={`1.5px solid ${BEIGE}99`} bg={`${BEIGE}14`} lineHeight={0} maxW="100%">
            <Image src={actual.foto} alt="" display="block" w="auto" h="auto" maxW="100%" maxH={{ base: "420px", md: "400px" }} objectFit="contain" />
          </FotoViva>
          <Text key={`f${sel}`} textAlign="center" fontSize={{ base: "lg", md: "2xl" }} lineHeight="1.5" maxW="680px">
            <PalabrasVivas texto={en ? actual.frase.en : actual.frase.es} cursivas total={1} retraso={0.3} />
          </Text>
        </Flex>

        {/* El resto, en pequeño: columna a la derecha; en móvil, fila debajo. */}
        {resto.length > 0 && (
          <Flex
            flexWrap="wrap"
            justify="center"
            align="flex-start"
            alignContent="flex-start"
            gap={{ base: 3, md: 4 }}
            w={{ base: "100%", md: "300px" }}
            flexShrink={0}
            // Scroll vertical propio: en móvil la tira de abajo, en escritorio la columna de la derecha.
            maxH={{ base: "230px", md: "400px" }}
            overflowY="auto"
            overscrollBehavior="contain"
            p="4px"
            sx={{
              scrollbarWidth: "thin",
              scrollbarColor: `${BEIGE}99 transparent`,
              "&::-webkit-scrollbar": { width: "6px" },
              "&::-webkit-scrollbar-thumb": { background: `${BEIGE}99`, borderRadius: "3px" },
              "&::-webkit-scrollbar-track": { background: "transparent" },
            }}
          >
            {resto.map(({ p, i }) => (
              <Box
                key={p.foto}
                as="button"
                type="button"
                onClick={() => setSel(i)}
                aria-label={en ? p.frase.en : p.frase.es}
                w={{ base: "88px", md: "calc(50% - 8px)" }}
                sx={{ aspectRatio: "1 / 1" }}
                overflow="hidden"
                borderRadius="12px"
                border={`1.5px solid ${BEIGE}99`}
                cursor="pointer"
                opacity={0.85}
                transition="transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease"
                _hover={{ transform: "translateY(-3px)", opacity: 1 }}
                _focusVisible={focoBlanco}
              >
                <Image src={p.foto} alt="" w="100%" h="100%" objectFit="cover" />
              </Box>
            ))}
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}

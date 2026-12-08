import React, { useState } from "react";
import { Box, Flex, Image, SimpleGrid, Text } from "@chakra-ui/react";
import BandaFoto from "../global/BandaFoto";
import TituloSeccion from "../global/TituloSeccion";
import { Reveal } from "../global/Reveal";
import { focoBlanco } from "../global/foco";
import { DisciplinaBgLayer } from "../global/DisciplinaBgLayer";
import { sombraTexto } from "../global/disciplinaSombras";
import { FONDO_PAGINA_BEIGE as BEIGE } from "../../GlobalVariables";
import { FOTOS_PLATAFORMA } from "../../data/plataformaFotos";
import { presentacionPorKey, type PresentacionDisciplina } from "../../data/presentacionDisciplinas";
import { useNombreDisciplina } from "../../i18n/nombreDisciplina";
import TextoRico from "../global/TextoRico";

/**
 * «El conocimiento que tendrás disponible» (/asesoria, bajo el botón de reservar): la banda de mármol chocolate
 * (letra beige) con el título entre dos rayas, una frase debajo y, después, una foto GRANDE a la izquierda y varias
 * en miniatura a la derecha. Abajo, las ocho disciplinas (icono, fondo y nombre): al pulsar una, las fotos pasan a
 * ser las de esa disciplina. Las fotos viven en `data/plataformaFotos.ts`.
 */
const ORDEN = ["astrologia", "psicologia", "fisiologia", "nutricion", "ayurveda", "medicinachina", "cultura", "cabala"];

export function PlataformaGaleria({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  const nombreDe = useNombreDisciplina();
  const lista = ORDEN.map((k) => presentacionPorKey(k)).filter((d): d is PresentacionDisciplina => !!d);
  const [disc, setDisc] = useState(0);
  const [sel, setSel] = useState(0);
  const d = lista[disc];
  if (!d) return null;
  const fotos = FOTOS_PLATAFORMA[d.key] ?? [];
  const actual = fotos[Math.min(sel, fotos.length - 1)];

  const elegir = (i: number) => { setDisc(i); setSel(0); };

  return (
    <Box mt={{ base: 10, md: 16 }}>
      <BandaFoto foto="/img/fondos/marmol-chocolate.webp" fundido={55} pt={{ base: "56px", md: "80px" }} pb={{ base: "56px", md: "80px" }}>
        <Box w="100%" maxW="1180px" mx="auto" px={{ base: 5, md: 10, lg: 16 }}>
          <TituloSeccion color={BEIGE}>{titulo}</TituloSeccion>

          {subtitulo && (
            <Reveal inView amount={0.5} direction="up" distance={14} duration={0.9} delay={0.3}>
              <Text color={BEIGE} textAlign="center" maxW="820px" mx="auto" mt={{ base: 5, md: 7 }} fontSize={{ base: "lg", md: "xl", lg: "2xl" }} lineHeight="1.6" letterSpacing="0.01em">
                <TextoRico texto={subtitulo} />
              </Text>
            </Reveal>
          )}

          <Flex
            mt={{ base: 8, md: 12 }}
            direction={{ base: "column", md: "row" }}
            align="stretch"
            gap={{ base: 5, md: 8 }}
          >
            {/* La foto grande: cambia con un fundido al elegir otra (o de disciplina) */}
            <Reveal inView direction="right" distance={30} duration={1} flex={{ base: "none", md: "1.6" }} minW={0}>
              <Box position="relative">
                <Box position="absolute" inset="-9px" borderRadius="22px" border={`1px solid ${BEIGE}66`} pointerEvents="none" />
                {/* Marco de tamaño fijo: las fotos tienen proporciones distintas y la caja no debe saltar al cambiar. */}
                <Box borderRadius="14px" overflow="hidden" border={`1.5px solid ${BEIGE}`} position="relative" bg="#2b1407" sx={{ aspectRatio: "16 / 10" }}>
                  {actual ? (
                    <Image
                      key={actual.src}
                      src={actual.src}
                      alt={actual.alt}
                      w="100%"
                      h="100%"
                      objectFit="contain"
                      display="block"
                      sx={{
                        "@keyframes platCambia": { from: { opacity: 0, transform: "scale(1.02)" }, to: { opacity: 1, transform: "none" } },
                        animation: "platCambia 0.45s cubic-bezier(0.22,1,0.36,1) both",
                        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                      }}
                    />
                  ) : (
                    // Sin fotos todavía: el fondo de la disciplina con su icono.
                    <Flex key={d.key} position="absolute" inset={0} align="center" justify="center">
                      <DisciplinaBgLayer nom={d.nom} borderRadius="14px" />
                      <Box position="relative" zIndex={1} display="flex"><d.Icon size="96px" /></Box>
                    </Flex>
                  )}
                </Box>
              </Box>
            </Reveal>

            {/* Las miniaturas de esa disciplina, ordenadas a la derecha */}
            {/* En escritorio la columna mide lo mismo que la foto grande y las miniaturas se desplazan dentro. */}
            <Reveal inView direction="left" distance={30} duration={1} delay={0.15} flex="1" minW={0} position="relative">
              <SimpleGrid
                columns={{ base: 3, md: 2 }}
                spacing={{ base: 3, md: 4 }}
                alignContent="start"
                autoRows="max-content"
                position={{ base: "static", md: "absolute" }}
                inset={{ md: 0 }}
                overflowY={{ md: "auto" }}
                p={{ md: "2px" }}
                pr={{ md: 3 }}
                sx={{
                  scrollbarWidth: "thin",
                  scrollbarColor: `${BEIGE}66 transparent`,
                  "&::-webkit-scrollbar": { width: "5px" },
                  "&::-webkit-scrollbar-thumb": { background: `${BEIGE}66`, borderRadius: "9999px" },
                }}
              >
                {fotos.map((f, i) => {
                  const on = i === sel;
                  return (
                    <Box
                      key={f.src}
                      as="button"
                      type="button"
                      onClick={() => setSel(i)}
                      aria-pressed={on}
                      aria-label={f.alt}
                      borderRadius="10px"
                      overflow="hidden"
                      border={`${on ? 2 : 1.5}px solid ${on ? BEIGE : `${BEIGE}66`}`}
                      opacity={on ? 1 : 0.8}
                      transition="all 0.25s ease"
                      _hover={{ opacity: 1, transform: "translateY(-2px)" }}
                      _focusVisible={focoBlanco}
                    >
                      <Image src={f.src} alt="" w="100%" h="auto" display="block" loading="lazy" sx={{ aspectRatio: "16 / 10" }} objectFit="cover" />
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Reveal>
          </Flex>

          {/* El nombre de la elegida (solo móvil: en escritorio cada caja lleva el suyo). */}
          <Text display={{ base: "block", md: "none" }} mt={7} textAlign="center" color={BEIGE} fontWeight="700" fontSize="xl" letterSpacing="0.04em" aria-live="polite">
            {nombreDe(d.nom)}
          </Text>

          {/* Las ocho disciplinas: icono, fondo y nombre. Se pulsan para cambiar las fotos. */}
          <Box role="tablist" mt={{ base: 4, md: 12 }} display="grid" gridTemplateColumns={{ base: "repeat(4, 1fr)", md: "repeat(4, 1fr)" }} gap={{ base: 3, md: 5 }}>
            {lista.map((p, i) => {
              const activo = i === disc;
              return (
                <Reveal key={p.key} inView amount={0.3} direction="up" distance={14} duration={0.6} delay={0.1 + (i % 4) * 0.08}>
                  <Box
                    as="button"
                    type="button"
                    role="tab"
                    aria-selected={activo}
                    aria-label={nombreDe(p.nom)}
                    title={nombreDe(p.nom)}
                    onClick={() => elegir(i)}
                    position="relative"
                    overflow="hidden"
                    w="100%"
                    h={{ base: "64px", md: "92px" }}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    gap={3}
                    px={{ base: 1, md: 4 }}
                    borderRadius={{ base: "xl", md: "2xl" }}
                    bg={p.bg}
                    border={`${activo ? 2 : 1.5}px solid ${activo ? BEIGE : `${BEIGE}55`}`}
                    opacity={activo ? 1 : 0.8}
                    transition="all 0.3s ease"
                    _hover={{ opacity: 1, transform: "translateY(-2px)" }}
                    _focusVisible={focoBlanco}
                  >
                    <DisciplinaBgLayer nom={p.nom} borderRadius="2xl" talCual />
                    <Box position="relative" zIndex={1} display="flex" flexShrink={0}>
                      <p.Icon size={{ base: "30px", md: "34px" }} />
                    </Box>
                    <Text
                      display={{ base: "none", md: "block" }}
                      position="relative"
                      zIndex={1}
                      color={p.txt}
                      textShadow={sombraTexto(p.nom, p.bg)}
                      fontWeight={activo ? "700" : "600"}
                      fontSize="lg"
                      letterSpacing="0.03em"
                      lineHeight="1.2"
                      noOfLines={2}
                      textAlign="left"
                    >
                      {nombreDe(p.nom)}
                    </Text>
                  </Box>
                </Reveal>
              );
            })}
          </Box>
        </Box>
      </BandaFoto>
    </Box>
  );
}

export default PlataformaGaleria;

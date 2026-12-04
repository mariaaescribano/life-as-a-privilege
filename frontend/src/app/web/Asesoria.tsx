import React, { useEffect, useState } from "react";
import { Box, Flex, Image, SimpleGrid, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import SiteHeader from "../../components/global/SiteHeader";
import TrasCabecera from "../../components/global/TrasCabecera";
import SiteFooter from "../../components/global/Footer";
import { Reveal } from "../../components/global/Reveal";
import WelcomeCabecera from "../../components/welcome/WelcomeCabecera";
import { focoBlanco } from "../../components/global/foco";
import {
  FONDO_PAGINA_BEIGE as BEIGE, FONDO_PAGINA_TURQUESA as T,
  astrologiaNom, astrologiaBg, astrologiaTxt,
  neuropsicologiaNom, neuropsicologiaBg, neuropsicologiaTxt,
  fisiologiaNom, fisiologiaBg, fisiologiaTxt,
  culturaNom, culturaBg, culturaTxt,
} from "../../GlobalVariables";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { sombraTexto } from "../../components/global/disciplinaSombras";
import { PlataformaGaleria } from "../../components/web/PlataformaGaleria";
import BandaFoto from "../../components/global/BandaFoto";
import TextoRico from "../../components/global/TextoRico";
import { MandalaTinte } from "../../components/global/MandalaTinte";
import { FlechaBonita } from "../../components/global/FlechaBonita";
import { glowHeader } from "../../components/metodo/FotoBox";
import { FormacionPopup } from "../../components/web/FormacionPopup";
import { FORMACION_PSICOLOGIA, FORMACION_FISIOLOGIA } from "../../data/formacionAsesoria";
import { useT } from "../../i18n";

/**
 * Asesoría 1:1. POR AHORA solo lleva el titular «Asesorías 1:1» con su frase de debajo y, en medio, el
 * botón «Pedir una sesión gratuita» (que lleva a /reservar-cita). Todo lo demás (foto, cajas, «¿Cómo trabajo?»,
 * mapa de disciplinas, opiniones, formulario…) está fuera: la página completa se guardó en
 * `Asesoria.completa.tsx.txt`.
 */
// Las cuatro cajas, una debajo de otra, cada una con el fondo de su disciplina. `enlace`: "opiniones" lleva
// a las experiencias; "formacion" abre el popup con la formación de esa disciplina.
const CAJAS = [
  { n: 2, nom: neuropsicologiaNom, bg: neuropsicologiaBg, txt: neuropsicologiaTxt, ruta: "/disciplina/psicologia", parrafos: 2, enlace: "formacion" as const, lista: FORMACION_PSICOLOGIA },
  { n: 3, nom: fisiologiaNom, bg: fisiologiaBg, txt: fisiologiaTxt, ruta: "/disciplina/fisiologia", parrafos: 3, enlace: "formacion" as const, lista: FORMACION_FISIOLOGIA, marmol: "/img/fondos/fisio-marmol-rosa.webp" },
  { n: 4, nom: culturaNom, bg: culturaBg, txt: culturaTxt, ruta: "/disciplina/filosofia", parrafos: 2, enlace: null, marmol: "/img/fondos/filosofia-marmol-claro.webp" },
  { n: 1, nom: astrologiaNom, bg: astrologiaBg, txt: astrologiaTxt, ruta: "/disciplina/astrologia", parrafos: 3, enlace: "opiniones" as const, marmol: "/img/fondos/astrologia-marmol.webp", oscuro: true },
];

// El texto junto a mi foto: todo del mismo tamaño y fuente.
const HISTORIA = [
  { k: "asesoria.historia.p1" as const },
  { k: "asesoria.historia.p2" as const },
  { k: "asesoria.historia.p3" as const },
  { k: "asesoria.historia.p4" as const },
];

const Asesoria = () => {
  const t = useT();
  const navigate = useNavigate();
  // Popup de formación abierto (el número de la caja) o ninguno.
  const [formacion, setFormacion] = useState<number | null>(null);

  // La cabecera arranca un instante después de montar, para que se vea entrar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const id = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(id);
  }, []);

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="auto" />

      <Box flex="1">
        <WelcomeCabecera activo={mounted} titulo={t("asesoria.titulo")} subtitulo={t("asesoria.subtitulo")} mayusculas sinSeparador />

        <TrasCabecera>

        {/* ── Mi foto a la izquierda y mi texto a la derecha, sobre el mármol chocolate (letra beige) ── */}
        <Box mt={{ base: 10, md: 16 }}>
          <BandaFoto foto="/img/fondos/marmol-chocolate.webp" fundido={55} pt={{ base: "56px", md: "80px" }} pb={{ base: "56px", md: "80px" }}>
            <Flex
              w="100%"
              maxW="1180px"
              mx="auto"
              px={{ base: 5, md: 10, lg: 16 }}
              direction={{ base: "column", md: "row" }}
              align="center"
              gap={{ base: 8, md: 12, lg: 16 }}
            >
              <Reveal activo={mounted} direction="right" distance={36} scaleFrom={0.94} blur duration={1.2} w={{ base: "260px", md: "340px", lg: "400px" }} flexShrink={0}>
                {/* Doble marco: la foto con su borde y, por fuera, un filo fino desplazado. */}
                <Box position="relative">
                  <Box position="absolute" inset="-9px" borderRadius="30px" border={`1px solid ${BEIGE}66`} pointerEvents="none" />
                  <Box borderRadius="22px" overflow="hidden" border={`1.5px solid ${BEIGE}`}>
                    <Image src="/img/me/maria-quiensoy.webp" alt="María Escribano" w="100%" h="auto" display="block" />
                  </Box>
                </Box>
              </Reveal>

              <Flex position="relative" sx={{ isolation: "isolate" }} direction="column" flex="1" minW={0} gap={{ base: 4, md: 5 }} align={{ base: "center", md: "flex-start" }} textAlign={{ base: "center", md: "left" }}>
                {/* Parche del tono base del mármol detrás del texto: aplana las vetas justo donde hay letra y se
                    desvanece hacia los bordes, así el mármol se sigue viendo alrededor. */}
                <Box
                  position="absolute"
                  inset={{ base: "-24px -20px", md: "-44px -48px" }}
                  pointerEvents="none"
                  zIndex={-1}
                  style={{ background: "radial-gradient(ellipse at center, #2b1407f2 0%, #2b1407e6 55%, #2b140700 100%)" }}
                />
                {HISTORIA.map((h, i) => (
                  <Reveal key={h.k} activo={mounted} direction="left" distance={30} duration={0.9} delay={0.3 + i * 0.15}>
                    <Text
                      color={BEIGE}
                      fontSize={{ base: "lg", md: "xl", lg: "2xl" }}
                      lineHeight="1.65"
                      letterSpacing="0.01em"
                    >
                      <TextoRico texto={t(h.k)} />
                    </Text>
                  </Reveal>
                ))}
              </Flex>
            </Flex>
          </BandaFoto>
        </Box>

        {/* ── La frase de la metodología y, debajo, las cuatro cajas ── */}
        <Box px={{ base: 5, md: 10 }} pt={{ base: 8, md: 12 }}>
          <Reveal activo={mounted} direction="up" distance={16} duration={0.9}>
            <Text color={T} textAlign="center" maxW="1080px" mx="auto" fontSize={{ base: "lg", md: "2xl", lg: "3xl" }} lineHeight="1.5" fontStyle="italic" letterSpacing="0.04em">
              <TextoRico texto={t("asesoria.metodologia")} />
            </Text>
          </Reveal>

          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 6, md: 8 }} maxW="1080px" mx="auto" mt={{ base: 8, md: 12 }}>
            {CAJAS.map((c, idx) => {
              const marmol = (c as { marmol?: string }).marmol;
              // Con mármol claro la letra va en chocolate y sin sombra; con el mármol oscuro (Astrología)
              // sigue la letra y la sombra de la disciplina.
              const claro = marmol && !(c as { oscuro?: boolean }).oscuro;
              const tinta = claro ? T : c.txt;
              const sombra = claro ? "none" : sombraTexto(c.nom, c.bg);
              const parrafos = Array.from({ length: c.parrafos }, (_, i) => t(`asesoria.caja${c.n}.p${i + 1}` as any));
              return (
                <Reveal key={c.n} inView direction="up" distance={26} duration={0.9} delay={(idx % 2) * 0.15} h="100%">
                  <Flex
                    direction="column"
                    h="100%"
                    position="relative"
                    overflow="hidden"
                    borderRadius="2xl"
                    border={`1.5px solid ${tinta}`}
                    boxShadow={glowHeader(tinta)}
                    color={tinta}
                    px={{ base: 6, md: 9 }}
                    py={{ base: 7, md: 9 }}
                    transition="transform 0.35s cubic-bezier(0.22,1,0.36,1)"
                    _hover={{ transform: "translateY(-3px)" }}
                  >
                    {marmol ? <Box position="absolute" inset={0} borderRadius="2xl" bgImage={`url(${marmol})`} bgSize="cover" bgPosition="center" /> : <DisciplinaBgLayer nom={c.nom} borderRadius="2xl" />}
                    {/* Cuerpo humano: parche del tono claro del mármol detrás del texto, para aplanar las vetas oscuras
                        que cruzan las letras; se desvanece hacia los bordes de la caja. */}
                    {c.n === 3 && (
                      <Box
                        position="absolute"
                        inset="0"
                        pointerEvents="none"
                        style={{ background: "radial-gradient(ellipse 60% 48% at 50% 54%, #e9c2b2d9 0%, #e9c2b2a6 45%, #e9c2b200 100%)" }}
                      />
                    )}
                    <Flex position="relative" zIndex={1} direction="column" flex="1" textShadow={sombra}>
                      {/* Cabecera: el título a la izquierda y una raya fina debajo */}
                      <Flex align="center" gap={3}>
                        <Text fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="0.03em" lineHeight="1.15">
                          {t(`asesoria.caja${c.n}.titulo` as any)}
                        </Text>
                      </Flex>
                      <Box h="1px" w="100%" bg={`${tinta}88`} mt={{ base: 4, md: 5 }} mb={{ base: 4, md: 5 }} />

                      <Flex direction="column" gap={4} flex="1">
                        {parrafos.map((p, i) => (
                          <Text key={i} fontSize={{ base: "md", md: "lg" }} lineHeight="1.65"><TextoRico texto={p} /></Text>
                        ))}
                      </Flex>

                      {/* Pie: el enlace a la izquierda y, a la derecha, el botón a la página de la disciplina */}
                      <Flex align="center" justify="space-between" gap={4} wrap="wrap" mt={{ base: 6, md: 8 }} pt={{ base: 4, md: 5 }} borderTop={`1px solid ${tinta}44`}>
                        {c.enlace ? (
                          <Flex
                            as="button"
                            type="button"
                            onClick={() => (c.enlace === "opiniones" ? navigate("/opiniones") : setFormacion(c.n))}
                            title={t(`asesoria.caja${c.n}.enlace` as any)}
                            aria-label={t(`asesoria.caja${c.n}.enlace` as any)}
                            align="center"
                            justify="center"
                            w={{ base: "44px", md: "50px" }}
                            h={{ base: "44px", md: "50px" }}
                            borderRadius="full"
                            border={`1.5px solid ${tinta}`}
                            bg="transparent"
                            color={tinta}
                            transition="background 0.25s ease, transform 0.25s ease"
                            _hover={{ bg: `${tinta}1f`, transform: "translateY(-2px)" }}
                            _focusVisible={focoBlanco}
                          >
                            <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" w="24px" h="24px" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              {c.enlace === "opiniones" ? (
                                // Comentario: la burbuja de diálogo
                                <path d="M4 5.5h16v11H9.5L4.5 20v-3.5H4z" />
                              ) : (
                                // Medallita: el círculo y las dos cintas
                                <>
                                  <circle cx="12" cy="9" r="5" />
                                  <path d="M8.6 13.4 7 21l5-3 5 3-1.6-7.6" />
                                </>
                              )}
                            </Box>
                          </Flex>
                        ) : <Box />}
                        <Flex
                          as="button"
                          type="button"
                          role="group"
                          onClick={() => navigate(c.ruta)}
                          align="center"
                          gap={3}
                          px={{ base: 5, md: 6 }}
                          py="10px"
                          borderRadius="full"
                          border={`1.5px solid ${tinta}`}
                          bg="transparent"
                          color={tinta}
                          fontWeight="700"
                          fontSize={{ base: "md", md: "lg" }}
                          letterSpacing="0.06em"
                          textShadow={sombra}
                          transition="background 0.25s ease"
                          _hover={{ bg: `${tinta}1f` }}
                          _focusVisible={focoBlanco}
                        >
                          {t(`asesoria.caja${c.n}.boton` as any)}
                          <FlechaBonita size="30px" grosor={2} transition="transform 0.3s ease" _groupHover={{ transform: "translateX(5px)" }} />
                        </Flex>
                      </Flex>
                    </Flex>
                  </Flex>
                </Reveal>
              );
            })}
          </SimpleGrid>
        </Box>

        {CAJAS.filter((c) => c.lista).map((c) => (
          <FormacionPopup
            key={c.n}
            abierto={formacion === c.n}
            titulo={t(`asesoria.caja${c.n}.enlace` as any)}
            items={c.lista!}
            nom={c.nom}
            bg={c.bg}
            txt={(c as { marmol?: string }).marmol ? T : c.txt}
            marmol={(c as { marmol?: string }).marmol}
            onCerrar={() => setFormacion(null)}
          />
        ))}

        {/* ── El botón, en medio ── */}
        <Flex justify="center" pt={{ base: 12, md: 16 }} pb={{ base: 2, md: 4 }} px={5}>
          <Reveal activo={mounted} direction="up" distance={16} duration={0.9} delay={0.2}>
            <Flex
              as="button"
              type="button"
              onClick={() => navigate("/reservar-cita")}
              align="center"
              gap={{ base: 4, md: 6 }}
              px={{ base: 6, md: 10 }}
              py="14px"
              maxW="100%"
              borderRadius={{ base: "40px", md: "full" }}
              bg="transparent"
              border={`1.5px solid ${T}`}
              color={T}
              fontFamily="'EB Garamond', serif"
              fontWeight="700"
              fontSize={{ base: "sm", md: "lg" }}
              letterSpacing={{ base: "0.12em", md: "0.16em" }}
              textTransform="uppercase"
              textAlign={{ base: "left", md: "center" }}
              whiteSpace={{ base: "normal", md: "nowrap" }}
              cursor="pointer"
              transition="transform 0.3s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease"
              _hover={{ transform: "translateY(-2px)", bg: `${T}14` }}
              _active={{ transform: "translateY(0)" }}
              _focusVisible={focoBlanco}
            >
              <MandalaTinte h="26px" color={T} />
              {t("welcome.hero.pedirCita")}
            </Flex>
          </Reveal>
        </Flex>

        {/* ── La plataforma: mármol chocolate, el título entre dos rayas y las fotos ── */}
        <PlataformaGaleria titulo={t("asesoria.plataforma.titulo")} />
        <Box pb={{ base: 20, md: 28 }} />
        </TrasCabecera>
      </Box>

      <TrasCabecera><SiteFooter /></TrasCabecera>
    </Box>
  );
};

export default Asesoria;

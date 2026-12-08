import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getUserMe } from "../../api/userMe";
import { Box, Flex, Text } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { CabalaLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { IndiceCabala } from "../../components/metodo/IndiceCabala";
import { BotonCompania } from "../../components/global/BotonCompania";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { CabalaIlustracionesModal } from "../../components/metodo/CabalaIlustracionesModal";
import { CabalaSefiraIlustracionModal } from "../../components/metodo/CabalaSefiraIlustracionModal";
import { CabalaFotoIlustracion } from "../../components/metodo/CabalaFotoIlustracion";
import {
  fotoSenderoIlustracion,
  indiceIlustracionSendero,
} from "../../components/metodo/cabalaSenderoIlustraciones";
import { Reveal, RevealStagger, RevealItem } from "../../components/global/Reveal";
import { useSendero, useVinetasSenderos } from "../../components/metodo/cabalaEn";
import { CABALA_TOTAL_PAGINAS, paginaSendero } from "../../components/metodo/cabalaSefirot";
import {
  CABALA_SENDEROS,
  senderoPorNum,
  NOMBRE_SEFIRA,
  type SenderoContenido,
} from "../../components/metodo/cabalaSenderos";
import { cabalaBg, cabalaNom, cabalaTxt, CabalaIcon } from "../../GlobalVariables";
import { CAJA_GLOW } from "../../components/metodo/cabalaGlow";
import { useT } from "../../i18n";
import { Vivo, TituloVivo } from "../../components/metodo/CabalaVivo";

// Sombra OSCURA (casi negra), no del color del fondo: da contraste real al
// texto ámbar (cabalaTxt) sobre el fondo marrón, para que se lea bien.
const INK_SHADOW = "0 1px 4px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.72), 0 0 22px rgba(0,0,0,0.5)";
// El glow vive en cabalaGlow.ts: TODO el recorrido comparte el halo del header.

// Separación bajo el título de cada apartado: una rayita corta que se desvanece
// hacia la derecha (no una línea de lado a lado, que parecería el borde del box)
// y, sobre todo, aire arriba y abajo para que el título respire y no se pegue al
// texto. Aparece en TODOS los senderos, que comparten esta página.
const Divisor = ({ mt = 4, mb = 6 }: { mt?: any; mb?: any } = {}) => (
  <Box mt={mt} mb={mb} h="1px" w={{ base: "120px", md: "160px" }}
       bgGradient={`linear(to-r, ${cabalaTxt}88, ${cabalaTxt}33, transparent)`} />
);

// Todos los boxes llevan de fondo la imagen de Cábala (cabala.png) con EL MISMO
// velo que el header (el de DisciplinaBgLayer para Cábala: un negro al 40 %), no
// un velo marrón casi opaco: así la acuarela se ve igual de nítida en el header
// y en las cajas, en vez de quedar lavada. El contraste del texto ámbar lo pone
// INK_SHADOW, no el velo.
const Caja = ({ children }: { children: React.ReactNode }) => (
  <Box position="relative" overflow="hidden" w="100%"
       borderRadius="2xl" boxShadow={CAJA_GLOW}>
    <DisciplinaBgLayer nom={cabalaNom} borderRadius="2xl" />
    <Box position="relative" zIndex={1} px={{ base: 6, md: 9 }} py={{ base: 6, md: 8 }}>
      {children}
    </Box>
  </Box>
);

const TituloCaja = ({ children }: { children: React.ReactNode }) => (
  <Text color={cabalaTxt} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" letterSpacing="0.14em"
        textTransform="uppercase" style={{ textShadow: `0 0 18px ${cabalaTxt}55` }}>
    <TituloVivo>{children}</TituloVivo>
  </Text>
);

const Parrafos = ({ items }: { items: string[] }) => (
  <RevealStagger inView display="flex" flexDirection="column" gap={3.5}>
    {items.map((p, i) => (
      <RevealItem key={i}>
        <Text color={`${cabalaTxt}f2`} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.85"
              style={{ textShadow: INK_SHADOW }}><Vivo>{p}</Vivo></Text>
      </RevealItem>
    ))}
  </RevealStagger>
);

// Ojo del botón "Ilustraciones" (se pinta a la izquierda del texto). El mismo
export default function MetodoCabalaSendero() {
  const t = useT();
  const navigate = useNavigate();
  const { num } = useParams<{ num: string }>();
  // El contenido del sendero en el idioma activo (lo que falte se lee en
  // español). El `num`, la letra y el signo hebreo no se traducen.
  const sendero: SenderoContenido | undefined = useSendero(num ? Number(num) : undefined);
  const vinetasSenderos = useVinetasSenderos();

  const [loading, setLoading] = useState(true);
  const [ilusOpen, setIlusOpen] = useState(false);
  // Visor abierto por la FOTO de este sendero (la de su cabecera).
  const [fotoOpen, setFotoOpen] = useState(false);
  const { prevNum, nextNum } = useMemo(() => {
    const i = sendero ? CABALA_SENDEROS.findIndex((s) => s.num === sendero.num) : -1;
    return {
      prevNum: i > 0 ? CABALA_SENDEROS[i - 1].num : null,
      nextNum: i >= 0 && i < CABALA_SENDEROS.length - 1 ? CABALA_SENDEROS[i + 1].num : null,
    };
  }, [sendero]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    if (!sendero) { navigate("/metodo/cabala/senderos"); return; }

    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.cabala_suscrito) { navigate("/metodo/cabala"); return; }
      } catch {
        navigate("/metodo/cabala");
        return;
      } finally {
        setLoading(false);
      }
    })();
  }, [num, navigate, sendero]);

  // Recorrido abierto: no se guarda ni se pide nada.
  const ir = (ruta: string) => navigate(ruta);

  if (loading || !sendero) {
    return <CabalaLoading />;
  }

  const tieneContenido = sendero.une.length > 0 || sendero.test.length > 0;
  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="850px" gap={6}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<CabalaIcon size={{ base: "40px", md: "56px" }} />}
              title={`${sendero.letra} (${sendero.hebreo})`}
              pageLabel={`${paginaSendero(sendero.orden)}/${CABALA_TOTAL_PAGINAS}`}
              compact
              bgColor={`${cabalaBg}dd`}
              color={cabalaTxt}
              nom={cabalaNom}
              mb={0}
              prev={prevNum
                ? { label: `← ${senderoPorNum[prevNum]?.letra ?? t("comun.anterior")}`, onClick: () => void ir(`/metodo/cabala/sendero/${prevNum}`) }
                : { label: `← ${t("metodo.cabala.paso.senderos")}`, onClick: () => void ir("/metodo/cabala/senderos") }}
              extra={{ label: t("metodo.ilustraciones"), onClick: () => setIlusOpen(true)}}
              next={nextNum
                ? { label: `${senderoPorNum[nextNum]?.letra ?? t("comun.siguiente")} →`, onClick: () => ir(`/metodo/cabala/sendero/${nextNum}`) }
                : { label: `${t("metodo.cabala.paso.cursos")} →`, onClick: () => ir("/metodo/cabala/cursos") }}
            />
          </Reveal>

          {/* ── Cabecera del sendero ── */}
          <Reveal direction="up" distance={18} delay={0.08} duration={0.65} w="100%">
            <Box w="100%" position="relative" overflow="hidden"
                 borderRadius="3xl" boxShadow={CAJA_GLOW}>
              <DisciplinaBgLayer nom={cabalaNom} borderRadius="3xl" />
              <Flex position="relative" zIndex={1} align="center" gap={{ base: 5, md: 7 }} direction={{ base: "column", sm: "row" }}
                    textAlign={{ base: "center", sm: "left" }} px={{ base: 6, md: 10 }} py={{ base: 7, md: 9 }}>
                {/* La foto del sendero abre la cabecera: es lo primero que se ve
                    y deja identificada la letra de un vistazo. Pinchándola se
                    abre su ilustración a pantalla completa. */}
                {fotoSenderoIlustracion(sendero.num) && (
                  <CabalaFotoIlustracion
                    src={fotoSenderoIlustracion(sendero.num)!}
                    alt={`${sendero.letra} (${sendero.hebreo})`}
                    onClick={() => setFotoOpen(true)}
                    size={{ base: "100%", sm: "150px", md: "180px", lg: "200px" }}
                    maxW={{ base: "260px", sm: "150px", md: "180px", lg: "200px" }}
                  />
                )}
                {/* La letra hebrea baja de tamaño ahora que comparte fila con la
                    foto: sigue siendo el emblema, pero sin comerse la cabecera. */}
                <Text fontSize={{ base: "64px", md: "84px" }} lineHeight="1" color={cabalaTxt} flexShrink={0}
                      style={{ textShadow: `0 0 26px ${cabalaTxt}88, 0 0 60px ${cabalaTxt}44` }}>
                  {sendero.hebreo}
                </Text>
                <Box>
                  <Text color={`${cabalaTxt}cc`} fontSize="sm" letterSpacing="0.18em" textTransform="uppercase"
                        style={{ textShadow: INK_SHADOW }}>
                    {t("metodo.cabala.sendero.sendero", { letra: sendero.letra })}
                  </Text>
                  <Text color={cabalaTxt} fontSize={{ base: "2xl", md: "3xl" }} fontWeight="700" lineHeight="1.15" mt={1}
                        style={{ textShadow: `0 0 20px ${cabalaTxt}55` }}>
                    <Vivo retraso={0.6}>{sendero.titulo || `De ${NOMBRE_SEFIRA[sendero.from]} a ${NOMBRE_SEFIRA[sendero.to]}`}</Vivo>
                  </Text>
                  <Flex align="center" gap={3} mt={3} justify={{ base: "center", sm: "flex-start" }} wrap="wrap">
                    <Text color={`${cabalaTxt}ee`} fontSize={{ base: "lg", md: "xl" }} letterSpacing="0.06em"
                          style={{ textShadow: INK_SHADOW }}>
                      {NOMBRE_SEFIRA[sendero.from]} → {NOMBRE_SEFIRA[sendero.to]}
                    </Text>
                    {sendero.palabraClave && (
                      <Text color={cabalaTxt} fontSize="xs" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase"
                            bg={`${cabalaTxt}18`} border={`1.5px solid ${cabalaTxt}55`} borderRadius="full" px={3} py={1}>
                        {sendero.palabraClave}
                      </Text>
                    )}
                  </Flex>
                </Box>
              </Flex>
            </Box>
          </Reveal>

          {!tieneContenido && (
            <Text color="rgba(255,255,255,0.85)" fontStyle="italic" textAlign="center" style={{ textShadow: INK_SHADOW }}>
              {t("metodo.cabala.sefira.contenidoPronto")}
            </Text>
          )}

          {/* ── Significado tradicional ── */}
          {/* Todas las cajas de aquí abajo quedan bajo el pliegue en móvil:
              entran al asomar en pantalla (inView), con un delay corto. */}
          {sendero.significadoTradicional && (
            <Reveal inView once amount={0.2} direction="up" distance={20} delay={0.1} duration={0.6} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sendero.significado")}</TituloCaja>
                <Divisor />
                <Text color={`${cabalaTxt}f2`} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.85" whiteSpace="pre-line"
                      style={{ textShadow: INK_SHADOW }}>
                  <Vivo>{sendero.significadoTradicional}</Vivo>
                </Text>
              </Caja>
            </Reveal>
          )}

          {/* ── Traducción psicológica ── */}
          {sendero.traduccionPsicologica && (
            <Reveal inView once amount={0.2} direction="up" distance={20} delay={0.1} duration={0.6} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sendero.psicologica")}</TituloCaja>
                <Divisor />
                <Text color={`${cabalaTxt}f2`} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.85" whiteSpace="pre-line"
                      style={{ textShadow: INK_SHADOW }}>
                  <Vivo>{sendero.traduccionPsicologica}</Vivo>
                </Text>
              </Caja>
            </Reveal>
          )}

          {/* ── Pregunta de reflexión ── */}
          {sendero.pregunta && (
            <Reveal inView once amount={0.2} direction="up" distance={16} delay={0.1} duration={0.6} display="flex" justifyContent="center">
              <Text color="white" fontSize={{ base: "lg", md: "2xl" }} fontStyle="italic" fontWeight="600"
                    textAlign="center" maxW="640px" lineHeight="1.5" style={{ textShadow: INK_SHADOW }}>
                <Vivo>{sendero.pregunta}</Vivo>
              </Text>
            </Reveal>
          )}

          {/* ── ¿Qué une este sendero? ── */}
          {sendero.une.length > 0 && (
            <Reveal inView once amount={0.2} direction="up" distance={20} delay={0.1} duration={0.6} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sendero.queUne")}</TituloCaja>
                <Divisor />
                <Parrafos items={sendero.une} />
              </Caja>
            </Reveal>
          )}

          {/* ── Señales de práctica ── */}
          {sendero.senales.length > 0 && (
            <Reveal inView once amount={0.2} direction="up" distance={20} delay={0.1} duration={0.6} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sendero.senales")}</TituloCaja>
                <Divisor />
                <Text color={`${cabalaTxt}cc`} fontSize={{ base: "md", md: "lg" }} fontStyle="italic" mb={3.5}
                      style={{ textShadow: INK_SHADOW }}>
                  <Vivo>{t("metodo.cabala.sendero.observaSi")}</Vivo>
                </Text>
                <RevealStagger inView display="flex" flexDirection="column" gap={2.5}>
                  {sendero.senales.map((s, i) => (
                    <RevealItem key={i}>
                    <Flex align="flex-start" gap={3}>
                      <Box flexShrink={0} mt="10px" w="6px" h="6px" borderRadius="full" bg={cabalaTxt}
                           boxShadow={`0 0 8px ${cabalaTxt}aa`} />
                      <Text color={`${cabalaTxt}f2`} fontSize={{ base: "md", md: "lg" }} lineHeight="1.7"
                            style={{ textShadow: INK_SHADOW }}><Vivo>{s}</Vivo></Text>
                    </Flex>
                    </RevealItem>
                  ))}
                </RevealStagger>
              </Caja>
            </Reveal>
          )}

          {/* ── Has cruzado este umbral cuando… ── */}
          {sendero.umbral && (
            <Reveal inView once amount={0.2} direction="up" distance={20} delay={0.1} duration={0.6} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sendero.umbral")}</TituloCaja>
                <Divisor />
                <Text color={`${cabalaTxt}ff`} fontSize={{ base: "lg", md: "xl" }} fontWeight="600" lineHeight="1.8"
                      style={{ textShadow: INK_SHADOW }}>
                  <Vivo>{sendero.umbral}</Vivo>
                </Text>
              </Caja>
            </Reveal>
          )}

          {/* ── Frase de integración: directamente sobre el fondo (turquesa), sin box ── */}
          {sendero.integracion && (
            <Reveal inView once amount={0.2} direction="up" distance={18} delay={0.1} duration={0.7} w="100%" display="flex" justifyContent="center">
              <Text color="white" fontSize={{ base: "xl", md: "2xl" }} fontStyle="italic" fontWeight="600" textAlign="center"
                    maxW="680px" lineHeight="1.7" px={{ base: 2, md: 0 }} mt={{ base: 2, md: 4 }}
                    style={{ textShadow: INK_SHADOW }}>
                “<Vivo>{sendero.integracion}</Vivo>”
              </Text>
            </Reveal>
          )}

          {/* ── Botón «Siguiente» discreto, al final del todo ── */}
          <Reveal inView once amount={0.2} direction="up" distance={14} delay={0.15} duration={0.6} display="flex" justifyContent="center">
            <Box as="button"
                 onClick={() => ir(nextNum ? `/metodo/cabala/sendero/${nextNum}` : "/metodo/cabala/cursos")}
                 mt={{ base: 2, md: 4 }}
                 position="relative" overflow="hidden" display="inline-flex" alignItems="center"
                 // Lleva el cielo de Cábala de fondo (el mismo de las cajas de la página),
                 // contorno ámbar entero y halo.
                 px={{ base: 8, md: 10 }} py={{ base: 3, md: 3.5 }} borderRadius="full"
                 border={`2px solid ${cabalaTxt}`}
                 color={cabalaTxt}
                 fontSize={{ base: "md", md: "lg" }} fontWeight="700" letterSpacing="0.06em"
                 boxShadow={`0 0 18px ${cabalaTxt}55, 0 0 44px ${cabalaTxt}26, 0 6px 22px rgba(0,0,0,0.35)`}
                 style={{ textShadow: INK_SHADOW }}
                 cursor="pointer" transition="all 0.18s"
                 _hover={{ transform: "translateY(-2px)", boxShadow: `0 0 26px ${cabalaTxt}88, 0 0 60px ${cabalaTxt}3a, 0 8px 26px rgba(0,0,0,0.4)` }}>
              {/* Mismo fondo y mismo velo que las cajas (ver `Caja` arriba). */}
              <DisciplinaBgLayer nom={cabalaNom} borderRadius="full" />
              <Flex position="relative" zIndex={1} align="center" gap={2.5}>
                {nextNum ? t("metodo.cabala.sendero.siguiente") : t("metodo.cabala.paso.cursos")}
                <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="16px" h="16px" fill="currentColor">
                  <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
                </Box>
              </Flex>
            </Box>
          </Reveal>
        </Flex>
      </Flex>

      <BotonCompania color={cabalaTxt} bgColor={cabalaBg} disciplinaNom={cabalaNom} />
      <SiteFooter />

      <IndiceCabala />

      {/* Galería de ilustraciones de Cábala (Origen · Sefirot · Senderos). */}
      <CabalaIlustracionesModal isOpen={ilusOpen} onClose={() => setIlusOpen(false)} />

      {/* Ilustración de ESTE sendero, abierta desde su foto. Se le pasa la
          secuencia de los 22 para poder seguir con las flechas. */}
      <CabalaSefiraIlustracionModal
        isOpen={fotoOpen}
        vinetas={vinetasSenderos}
        initialIndex={indiceIlustracionSendero(sendero.num)}
        onClose={() => setFotoOpen(false)}
      />
    </Box>
  );
}

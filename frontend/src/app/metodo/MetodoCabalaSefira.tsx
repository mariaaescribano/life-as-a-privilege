import React, { useEffect, useMemo, useRef, useState } from "react";
import { TEXTO_PAGINA } from "../../GlobalVariables";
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
import { Reveal, RevealStagger, RevealItem } from "../../components/global/Reveal";
import { Vivo, TituloVivo } from "../../components/metodo/CabalaVivo";
import { CabalaNotaModal } from "../../components/metodo/CabalaNotaModal";
import { CabalaIlustracionesModal } from "../../components/metodo/CabalaIlustracionesModal";
import { CabalaSefiraIlustracionModal } from "../../components/metodo/CabalaSefiraIlustracionModal";
import { CabalaFotoIlustracion } from "../../components/metodo/CabalaFotoIlustracion";
import {
  fotoSefira,
  indiceIlustracionSefira,
} from "../../components/metodo/cabalaIlustraciones";
import {
  cabalaSefirotMap,
  CABALA_SEFIROT_ORDEN,
  CABALA_TOTAL_PAGINAS,
  type SefiraContenido,
  type CabalaPageKey,
} from "../../components/metodo/cabalaSefirot";
import { useSefira, useVinetasSefirot } from "../../components/metodo/cabalaEn";
import { useT } from "../../i18n";
import { cabalaBg, cabalaNom, cabalaTxt, CabalaIcon } from "../../GlobalVariables";
import { CAJA_GLOW } from "../../components/metodo/cabalaGlow";

// Sombra OSCURA (casi negra), no del color del fondo: da contraste real al
// texto ámbar (cabalaTxt) sobre el fondo marrón, para que se lea bien.
const INK_SHADOW = "0 1px 4px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.72), 0 0 22px rgba(0,0,0,0.5)";
// El glow vive en cabalaGlow.ts: TODO el recorrido comparte el halo del header.

/* ── Separador horizontal: línea completa, de la misma opacidad en todo el
   ancho (sin degradado que se desvanezca por los extremos) ── */
const Divisor = ({ mb = 4, mt = 0 }: { mb?: any; mt?: any }) => (
  <Box h="1px" w="100%" mb={mb} mt={mt} bg={`${cabalaTxt}55`} />
);

/* ── Box base: el fondo es la imagen de Cábala (cabala.png) con un velo oscuro
   MUY suave (transparente, sin tinte marrón) para que la acuarela se vea bien y
   solo suba lo justo el contraste del texto ámbar (que además lleva su propia
   sombra, INK_SHADOW), y SIN border line. TODOS los boxes del recorrido
   comparten esta caja. Acepta props extra (p.ej. h="100%"). ── */
const CAJA_OVERLAY = "rgba(0,0,0,0.35)";
const Caja = ({ children, ...rest }: React.ComponentProps<typeof Box>) => (
  <Box
    position="relative"
    overflow="hidden"
    w="100%"
    borderRadius="2xl"
    boxShadow={CAJA_GLOW}
    {...rest}
  >
    <DisciplinaBgLayer nom={cabalaNom} borderRadius="2xl" overlay={CAJA_OVERLAY} />
    <Box position="relative" zIndex={1} px={{ base: 6, md: 9 }} py={{ base: 6, md: 8 }}>
      {children}
    </Box>
  </Box>
);

const TituloCaja = ({ children }: { children: React.ReactNode }) => (
  <Text
    color={cabalaTxt}
    fontSize={{ base: "lg", md: "xl" }}
    fontWeight="700"
    letterSpacing="0.14em"
    textTransform="uppercase"
    style={{ textShadow: `0 0 18px ${cabalaTxt}55` }}
  >
    <TituloVivo>{children}</TituloVivo>
  </Text>
);

/* ── Item de lista con marcador dorado. Es un RevealItem: dentro de un
   RevealStagger entra en cascada (uno a uno); suelto, se muestra sin animar. ── */
const ItemLista = ({ children }: { children: React.ReactNode }) => (
  <RevealItem>
    <Flex align="flex-start" gap={3}>
      <Box
        flexShrink={0}
        mt="10px"
        w="6px"
        h="6px"
        borderRadius="full"
        bg={cabalaTxt}
        boxShadow={`0 0 8px ${cabalaTxt}aa`}
      />
      <Text
        color={`${cabalaTxt}dd`}
        fontSize={{ base: "lg", md: "xl" }}
        lineHeight="1.7"
        style={{ textShadow: INK_SHADOW }}
      >
        <Vivo>{children}</Vivo>
      </Text>
    </Flex>
  </RevealItem>
);

/* ── Flecha del carrusel ── */
const FlechaCarrusel = ({ dir, onClick }: { dir: "left" | "right"; onClick: () => void }) => (
  <Box
    as="button"
    onClick={onClick}
    flexShrink={0}
    w={{ base: "34px", md: "38px" }}
    h={{ base: "34px", md: "38px" }}
    borderRadius="full"
    display="flex"
    alignItems="center"
    justifyContent="center"
    bg="rgba(255,255,255,0.12)"
    border={`1.5px solid ${cabalaTxt}88`}
    color="white"
    cursor="pointer"
    transition="all 0.18s"
    sx={{ backdropFilter: "blur(4px)", WebkitTapHighlightColor: "transparent" }}
    _hover={{ bg: "rgba(255,255,255,0.2)", borderColor: cabalaTxt, transform: "scale(1.08)" }}
    _active={{ transform: "scale(0.94)" }}
  >
    <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="20px" h="20px" fill="currentColor"
         style={{ transform: dir === "left" ? "scaleX(-1)" : undefined, filter: `drop-shadow(0 0 4px ${cabalaBg})` }}>
      <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
    </Box>
  </Box>
);

export default function MetodoCabalaSefira() {
  const t = useT();
  const navigate = useNavigate();
  const { key } = useParams<{ key: CabalaPageKey }>();
  // El contenido de la dimensión en el idioma activo (lo que falte por traducir
  // se lee en español). La estructura —clave, número, fotos— sigue saliendo del
  // fichero español, así que `cabalaSefirotMap` se usa para los NOMBRES de las
  // sefirot vecinas, que no se traducen.
  const sefira: SefiraContenido | undefined = useSefira(key);
  const vinetasSefirot = useVinetasSefirot();

  const [loading, setLoading] = useState(true);
  const [ilusOpen, setIlusOpen] = useState(false);
  // Visor abierto por la FOTO de esta sefirá (la del box de intro): entra
  // directamente por su ilustración y desde ahí se puede seguir con las flechas.
  const [fotoOpen, setFotoOpen] = useState(false);
  const [carruselIdx, setCarruselIdx] = useState(0);
  // Hacia dónde se ha movido el carrusel: la frase nueva entra por el lado del
  // que viene (antes todas entraban igual y no se sentía el movimiento).
  const [carruselDir, setCarruselDir] = useState<1 | -1>(1);
  const [notaOpen, setNotaOpen] = useState(false);
  // Navegación prev/next dentro del recorrido de sefirot.
  const { prevKey, nextKey } = useMemo(() => {
    const i = key ? CABALA_SEFIROT_ORDEN.indexOf(key) : -1;
    return {
      prevKey: i > 0 ? CABALA_SEFIROT_ORDEN[i - 1] : null,
      nextKey: i >= 0 && i < CABALA_SEFIROT_ORDEN.length - 1 ? CABALA_SEFIROT_ORDEN[i + 1] : null,
    };
  }, [key]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setCarruselIdx(0);
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    if (!sefira) { navigate("/metodo/cabala/arbol"); return; }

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
  }, [key, navigate, sefira]);

  /* ── Carrusel de la intro: flechas, teclado y swipe ──
     Antes solo se podía pasar con las dos flechas. Ahora se pasa como se espera
     de un carrusel: con ← →, arrastrando con el dedo, o con las flechas y los
     puntos de siempre. */
  const nIntroTotal = sefira?.intro.length ?? 0;
  const pasarIntro = (delta: 1 | -1) => {
    if (nIntroTotal < 2) return;
    setCarruselDir(delta);
    setCarruselIdx((i) => (i + delta + nIntroTotal) % nIntroTotal);
  };
  const irAIntro = (i: number) => {
    setCarruselDir(i >= carruselIdx ? 1 : -1);
    setCarruselIdx(i);
  };
  const touchIntro = useRef<{ x: number; y: number } | null>(null);
  const onIntroTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchIntro.current = { x: t.clientX, y: t.clientY };
  };
  const onIntroTouchEnd = (e: React.TouchEvent) => {
    if (!touchIntro.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchIntro.current.x;
    const dy = t.clientY - touchIntro.current.y;
    touchIntro.current = null;
    // Solo cuenta como swipe si el gesto es claramente horizontal: si no, se
    // robaría el scroll vertical de la página.
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 45) pasarIntro(dx < 0 ? 1 : -1);
  };

  useEffect(() => {
    if (nIntroTotal < 2) return;
    const onKey = (e: KeyboardEvent) => {
      // Con un modal abierto (ilustraciones, foto, nota) las flechas no son nuestras.
      if (ilusOpen || fotoOpen || notaOpen) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowRight") pasarIntro(1);
      else if (e.key === "ArrowLeft") pasarIntro(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nIntroTotal, ilusOpen, fotoOpen, notaOpen]);

  if (loading || !sefira) {
    return <CabalaLoading />;
  }

  const tieneContenido = sefira.intro.length > 0;
  const nIntro = sefira.intro.length;

  // Recorrido abierto: no se guarda nada ni se pide rellenar nada. El «siguiente» vive en un
  // solo sitio (lo usan la cabecera y el pie).
  const siguiente = nextKey
    ? { label: `${cabalaSefirotMap[nextKey].titulo} →`, onClick: () => navigate(`/metodo/cabala/sefira/${nextKey}`) }
    : { label: `${t("metodo.cabala.paso.senderos")} →`, onClick: () => navigate("/metodo/cabala/senderos") };

  return (
    <Box minH="100vh" display="flex" flexDirection="column" fontFamily="'EB Garamond', serif"
         bg="#F0DCC0">
      <SiteHeader variant="private" />

      {/* Animaciones de la página, en un solo sitio (antes el keyframe del
          carrusel vivía dentro de su propio box y solo existía si había intro). */}
      <style>{`
        @keyframes cabalaEntraDer {
          from { opacity: 0; transform: translateX(26px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
        @keyframes cabalaEntraIzq {
          from { opacity: 0; transform: translateX(-26px); }
          to   { opacity: 1; transform: translateX(0);     }
        }
        /* El botón «siguiente» respira en cuanto la dimensión queda completa:
           es el premio, y de paso dice sin palabras que ya se puede pasar. */
        @keyframes cabalaListo {
          0%,100% { box-shadow: 0 0 14px ${cabalaTxt}44, 0 0 30px ${cabalaTxt}22; }
          50%     { box-shadow: 0 0 22px ${cabalaTxt}88, 0 0 48px ${cabalaTxt}44; }
        }
      `}</style>

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="850px" gap={6}>

          {/* Header con botón "Ilustraciones" en el medio */}
          <Reveal direction="down" distance={16} duration={0.6} w="100%">
            <Box position="relative" w="100%" display="flex" justifyContent="center">
              <MetodoStepHeader
                icon={<CabalaIcon size={{ base: "40px", md: "56px" }} />}
                title={`${sefira.numero}. ${sefira.titulo}`}
                pageLabel={`${sefira.numero + 2}/${CABALA_TOTAL_PAGINAS}`}
                compact
                bgColor={`${cabalaBg}dd`}
                color={cabalaTxt}
                nom={cabalaNom}
                mb={0}
                prev={prevKey
                  ? { label: `← ${cabalaSefirotMap[prevKey].titulo}`, onClick: () => navigate(`/metodo/cabala/sefira/${prevKey}`) }
                  : { label: `← ${t("metodo.cabala.paso.arbolCorto")}`, onClick: () => navigate("/metodo/cabala/arbol") }}
                extra={{ label: t("metodo.ilustraciones"), onClick: () => setIlusOpen(true)}}
                next={siguiente}
              />
            </Box>
          </Reveal>

          {/* Frase bajo el header — BLANCA y sin sombra: va sobre el turquesa
              limpio, y ahí el ámbar de Cábala se lee mal (1,5:1 de contraste).
              El color de la disciplina, solo dentro de las cajas. */}
          {sefira.frase && (
            <Reveal direction="up" distance={14} delay={0.08} duration={0.6} display="flex" justifyContent="center">
              <Text
                color="white"
                fontSize={{ base: "lg", md: "2xl" }}
                fontStyle="italic"
                fontWeight="600"
                textAlign="center"
                maxW="640px"
                lineHeight="1.5"
              >
                <Vivo total={1.2}>{sefira.frase}</Vivo>
                {sefira.nota && (
                  <Box
                    as="button"
                    onClick={() => setNotaOpen(true)}
                    display="inline-flex"
                    alignItems="center"
                    justifyContent="center"
                    verticalAlign="super"
                    ml={1.5}
                    w={{ base: "22px", md: "24px" }}
                    h={{ base: "22px", md: "24px" }}
                    borderRadius="full"
                    // El asterisco va con la frase, así que también en blanco:
                    // es parte del texto que cae sobre el turquesa, no una pieza
                    // de caja.
                    bg="rgba(255,255,255,0.16)"
                    border="1.5px solid white"
                    color="white"
                    fontSize={{ base: "md", md: "lg" }}
                    fontWeight="800"
                    lineHeight="1"
                    cursor="pointer"
                    transition="all 0.18s"
                    boxShadow="0 0 10px rgba(255,255,255,0.55)"
                    aria-label={sefira.nota.titulo}
                    sx={{ WebkitTapHighlightColor: "transparent" }}
                    _hover={{ bg: "white", color: cabalaBg, transform: "scale(1.1)" }}
                  >
                    *
                  </Box>
                )}
              </Text>
            </Reveal>
          )}

          {!tieneContenido && (
            /* Fuera de caja: chocolate y sin sombra. */
            <Text color={TEXTO_PAGINA} fontStyle="italic" textAlign="center">
              {t("metodo.cabala.sefira.contenidoPronto")}
            </Text>
          )}

          {/* Box 1 — carrusel sobre imagen de Cábala */}
          {nIntro > 0 && (
            <Reveal direction="up" distance={24} scaleFrom={0.97} delay={0.12} duration={0.7} w="100%">
              <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden"
                   boxShadow={CAJA_GLOW}
                   onTouchStart={onIntroTouchStart} onTouchEnd={onIntroTouchEnd}
                   sx={{ touchAction: "pan-y" }}>
                <DisciplinaBgLayer nom={cabalaNom} borderRadius="2xl" />
                {/* Foto de la sefirá a la IZQUIERDA y el carrusel de intro a la
                    derecha: la estructura de siempre para un box con ilustración
                    (la del cómic). Al pincharla se abre a pantalla completa. */}
                <Flex position="relative" zIndex={1} direction={{ base: "column", md: "row" }}
                      align="center" gap={{ base: 5, md: 8 }}
                      px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }} minH={{ base: "220px", md: "260px" }}>
                  {fotoSefira(sefira.key) && (
                    <CabalaFotoIlustracion
                      src={fotoSefira(sefira.key)!}
                      alt={sefira.titulo}
                      onClick={() => setFotoOpen(true)}
                      size={{ base: "100%", md: "210px", lg: "240px" }}
                      maxW={{ base: "280px", md: "210px", lg: "240px" }}
                    />
                  )}
                  <Flex align="center" flex="1" minW={0} w="100%">
                    {/* Las flechas van ABAJO, a los lados de los puntos: deja el
                        texto a todo el ancho y en el móvil queda más limpio. */}
                    <Flex direction="column" align="center" flex="1" minW={0} gap={5}>
                      <Text
                        key={carruselIdx}
                        color={cabalaTxt}
                        fontSize={{ base: "lg", md: "2xl" }}
                        lineHeight="1.9"
                        textAlign="center"
                        maxW="620px"
                        minH={{ base: "120px", md: "110px" }}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        style={{
                          textShadow: INK_SHADOW,
                          // Entra por el lado del que viene: hacia delante, desde la
                          // derecha; hacia atrás, desde la izquierda.
                          animation: `${carruselDir === 1 ? "cabalaEntraDer" : "cabalaEntraIzq"} 0.42s cubic-bezier(0.22,1,0.36,1)`,
                        }}
                      >
                        <Vivo total={1.2} retraso={carruselIdx === 0 ? 0.7 : 0}>{sefira.intro[carruselIdx]}</Vivo>
                      </Text>
                      <Flex align="center" gap={{ base: 4, md: 5 }}>
                        <FlechaCarrusel dir="left" onClick={() => pasarIntro(-1)} />
                        <Flex gap={2}>
                          {sefira.intro.map((_, i) => (
                            <Box
                              key={i}
                              as="button"
                              onClick={() => irAIntro(i)}
                              w={i === carruselIdx ? "22px" : "8px"}
                              h="8px"
                              borderRadius="full"
                              bg={i === carruselIdx ? cabalaTxt : "rgba(255,255,255,0.45)"}
                              transition="all 0.25s"
                              cursor="pointer"
                              boxShadow={i === carruselIdx ? `0 0 10px ${cabalaTxt}` : "none"}
                            />
                          ))}
                        </Flex>
                        <FlechaCarrusel dir="right" onClick={() => pasarIntro(1)} />
                      </Flex>
                    </Flex>
                  </Flex>
                </Flex>
              </Box>
            </Reveal>
          )}

          {/* Fila EQUILIBRADO / DESEQUILIBRADO — bajo el pliegue: entra al hacer scroll */}
          {(sefira.equilibrado.items.length > 0 || sefira.desequilibrado.items.length > 0) && (
            <Reveal inView once amount={0.1} direction="up" distance={30} scaleFrom={0.97} delay={0.1} duration={0.7} w="100%">
              <Flex direction={{ base: "column", md: "row" }} gap={{ base: 5, md: 6 }} w="100%" align="stretch">
                {sefira.equilibrado.items.length > 0 && (
                  <Box flex="1" display="flex">
                    <Caja h="100%">
                      <TituloCaja>{t("metodo.cabala.sefira.equilibrado")}</TituloCaja>
                      <Divisor mt={3} mb={4} />
                      {sefira.equilibrado.intro && (
                        <Text color={`${cabalaTxt}cc`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" mb={3.5} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                          <Vivo>{sefira.equilibrado.intro}</Vivo>
                        </Text>
                      )}
                      <RevealStagger inView display="flex" flexDirection="column" gap={2.5}>
                        {sefira.equilibrado.items.map((it, i) => <ItemLista key={i}>{it}</ItemLista>)}
                      </RevealStagger>
                      {sefira.equilibrado.extra && (
                        <>
                          <Divisor mt={5} mb={4} />
                          {sefira.equilibrado.extra.intro && (
                            <Text color={`${cabalaTxt}cc`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" mb={3.5} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                              <Vivo>{sefira.equilibrado.extra.intro}</Vivo>
                            </Text>
                          )}
                          <RevealStagger inView display="flex" flexDirection="column" gap={2.5}>
                            {sefira.equilibrado.extra.items.map((it, i) => <ItemLista key={i}>{it}</ItemLista>)}
                          </RevealStagger>
                        </>
                      )}
                    </Caja>
                  </Box>
                )}
                {sefira.desequilibrado.items.length > 0 && (
                  <Box flex="1" display="flex">
                    <Caja h="100%">
                      <TituloCaja>{t("metodo.cabala.sefira.desequilibrado")}</TituloCaja>
                      <Divisor mt={3} mb={4} />
                      {sefira.desequilibrado.intro && (
                        <Text color={`${cabalaTxt}cc`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" mb={3.5} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                          <Vivo>{sefira.desequilibrado.intro}</Vivo>
                        </Text>
                      )}
                      <RevealStagger inView display="flex" flexDirection="column" gap={2.5}>
                        {sefira.desequilibrado.items.map((it, i) => <ItemLista key={i}>{it}</ItemLista>)}
                      </RevealStagger>
                      {sefira.desequilibrado.extra && (
                        <>
                          <Divisor mt={5} mb={4} />
                          {sefira.desequilibrado.extra.intro && (
                            <Text color={`${cabalaTxt}cc`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" mb={3.5} lineHeight="1.6" style={{ textShadow: INK_SHADOW }}>
                              <Vivo>{sefira.desequilibrado.extra.intro}</Vivo>
                            </Text>
                          )}
                          <RevealStagger inView display="flex" flexDirection="column" gap={2.5}>
                            {sefira.desequilibrado.extra.items.map((it, i) => <ItemLista key={i}>{it}</ItemLista>)}
                          </RevealStagger>
                        </>
                      )}
                    </Caja>
                  </Box>
                )}
              </Flex>
            </Reveal>
          )}

          {/* Aquí iban «Preguntas para la reflexión» y «Ejercicio». Se han
              quitado del recorrido: la dimensión se cierra con la
              autoevaluación y la escala. El contenido sigue en cabalaSefirot.ts
              porque de él vive la página «Diez días» (una jornada por sefirá). */}
          {/* Clave de desarrollo — SIEMPRE lo último del recorrido de la sefirá */}
          {sefira.clave.length > 0 && (
            <Reveal inView once amount={0.15} direction="up" distance={30} scaleFrom={0.97} delay={0.1} duration={0.7} w="100%">
              <Caja>
                <TituloCaja>{t("metodo.cabala.sefira.clave")}</TituloCaja>
                <Divisor mt={3} mb={4} />
                {/* Cascada corta y que arranca en cuanto asoma el box: si no,
                    el párrafo largo reserva su alto pero se queda invisible y
                    la caja parece medio vacía. */}
                <RevealStagger inView amount={0.05} stagger={0.06} delayChildren={0}
                               display="flex" flexDirection="column" gap={3}>
                  {sefira.clave.map((p, i) => (
                    <RevealItem key={i}>
                      <Text color={`${cabalaTxt}dd`} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.75" style={{ textShadow: INK_SHADOW }}>
                        <Vivo>{p}</Vivo>
                      </Text>
                    </RevealItem>
                  ))}
                </RevealStagger>
              </Caja>
            </Reveal>
          )}

          {/* El botón de seguir vive FUERA del box, abajo a la derecha; a su
              izquierda, solo los avisos (qué falta o un fallo al guardar). */}
          <Reveal inView once amount={0.2} direction="up" distance={14} delay={0.15} duration={0.55} w="100%">
            <Flex align="center" justify="space-between" gap={4} wrap="wrap" w="100%">
              <Flex flex="1" />

              <Flex gap={3} wrap="wrap" ml="auto">
                <Box as="button"
                     onClick={siguiente.onClick}
                     position="relative" overflow="hidden"
                     px={7} py={2.5} borderRadius="full"
                     border={`1.5px solid ${cabalaTxt}`}
                     color={cabalaTxt}
                     // Bloqueado: el mismo botón, apagado. No hace falta quitarle
                     // el fondo para que se note que no se puede pulsar.
                     opacity={1}
                     fontWeight="700" fontSize={{ base: "sm", md: "md" }} letterSpacing="0.04em"
                     cursor="pointer"
                     boxShadow={CAJA_GLOW} transition="all 0.2s"
                     _hover={{ transform: "translateY(-1px)", boxShadow: `0 0 26px ${cabalaTxt}88` }}
                     _active={{ transform: "scale(0.97)" }}
                     // Al quedar la dimensión completa, el botón late: se ve que
                     // se acaba de desbloquear sin tener que leer nada.
                     style={{
                       textShadow: INK_SHADOW,
                     }}>
                  {/* El cielo de Cábala de fondo, igual que las cajas de la
                      página (mismo velo, así el ámbar se sigue leyendo). */}
                  <DisciplinaBgLayer nom={cabalaNom} borderRadius="full" overlay={CAJA_OVERLAY} />
                  <Box as="span" position="relative" zIndex={1}>{siguiente.label}</Box>
                </Box>
              </Flex>
            </Flex>
          </Reveal>
        </Flex>
      </Flex>

      <CabalaIlustracionesModal isOpen={ilusOpen} onClose={() => setIlusOpen(false)} />

      {/* Ilustración de ESTA sefirá, abierta desde su foto. Se le pasa la
          secuencia completa para poder seguir con las flechas a las demás. */}
      <CabalaSefiraIlustracionModal
        isOpen={fotoOpen}
        vinetas={vinetasSefirot}
        initialIndex={indiceIlustracionSefira(sefira.key)}
        onClose={() => setFotoOpen(false)}
      />

      {sefira.nota && (
        <CabalaNotaModal nota={sefira.nota} isOpen={notaOpen} onClose={() => setNotaOpen(false)} />
      )}

      <BotonCompania color={cabalaTxt} bgColor={cabalaBg} disciplinaNom={cabalaNom} />

      <SiteFooter />

      <IndiceCabala />
    </Box>
  );
}

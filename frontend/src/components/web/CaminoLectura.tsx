import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import TituloSeccion from "../global/TituloSeccion";
import FotoViva from "../global/FotoViva";
import PalabrasVivas from "../global/PalabrasVivas";
import { focoBlanco } from "../global/foco";
import { CAMINO_LECTURA, type PasoCamino } from "../../data/astrologiaCamino";
import { FONDO_PAGINA_BEIGE as BEIGE } from "../../GlobalVariables";
import { useIdioma, useT } from "../../i18n";

/**
 * Zona con scroll vertical y una barra PROPIA siempre visible (la del navegador, en móvil, ni se ve): raya a la derecha,
 * fuera de las miniaturas, con su tirador, y un fundido abajo mientras queden fotos por ver. El tirador se arrastra.
 */
function ZonaScroll({ children, maxH, w, color = BEIGE, fundido = "#050a1c" }: { children: React.ReactNode; maxH: React.ComponentProps<typeof Box>["maxH"]; w: React.ComponentProps<typeof Box>["w"]; color?: string; fundido?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ top: 0, size: 100, hay: false, final: true });
  const medir = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const hay = el.scrollHeight > el.clientHeight + 2;
    const size = Math.max(14, (el.clientHeight / el.scrollHeight) * 100);
    const max = el.scrollHeight - el.clientHeight;
    const top = max > 0 ? (el.scrollTop / max) * (100 - size) : 0;
    setM({ top, size, hay, final: el.scrollTop >= max - 2 });
  }, []);
  useEffect(() => {
    medir();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    window.addEventListener("resize", medir);
    return () => { ro.disconnect(); window.removeEventListener("resize", medir); };
  }, [medir, children]);

  const arrastrar = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    e.preventDefault();
    const pista = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const mover = (ev: PointerEvent) => {
      const frac = Math.min(1, Math.max(0, (ev.clientY - pista.top) / pista.height));
      el.scrollTop = frac * (el.scrollHeight - el.clientHeight);
    };
    mover(e.nativeEvent);
    const fin = () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", fin); };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", fin);
  };

  return (
    <Flex w={w} gap="10px" flexShrink={0} position="relative" maxH={maxH}>
      <Box position="relative" flex="1" minW={0} maxH={maxH} display="flex">
        <Flex
          ref={ref}
          onScroll={medir}
          flexWrap="wrap"
          justify="center"
          align="flex-start"
          alignContent="flex-start"
          gap={{ base: 3, md: 4 }}
          w="100%"
          maxH={maxH}
          overflowY="auto"
          overscrollBehavior="contain"
          p="4px"
          sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
        >
          {children}
        </Flex>
        {/* Fundido de abajo: mientras haya más fotos, la última fila se difumina hacia el mármol. */}
        <Box
          position="absolute"
          left={0}
          right={0}
          bottom={0}
          h="56px"
          pointerEvents="none"
          opacity={m.hay && !m.final ? 1 : 0}
          transition="opacity 0.3s ease"
          style={{ background: `linear-gradient(to top, ${fundido}dd, ${fundido}00)` }}
        />
      </Box>
      {m.hay && (
        <Box position="relative" w="8px" flexShrink={0} borderRadius="full" bg={`${color}33`} alignSelf="stretch">
          <Box
            position="absolute"
            left={0}
            right={0}
            borderRadius="full"
            bg={color}
            cursor="grab"
            onPointerDown={arrastrar}
            style={{ top: `${m.top}%`, height: `${m.size}%`, touchAction: "none" }}
          />
        </Box>
      )}
    </Flex>
  );
}

/**
 * «El camino de tu lectura», sobre el mármol azul oscuro: título entre rayas y, debajo, la foto elegida en grande
 * (a la izquierda; arriba en móvil) con su frase, y el resto de fotos en pequeño (a la derecha; abajo en móvil).
 * Al pulsar una pequeña pasa a ser la grande. Datos en `data/astrologiaCamino.ts`.
 */
export default function CaminoLectura({
  pasos = CAMINO_LECTURA,
  titulo,
  color = BEIGE,
  fundido = "#050a1c",
}: {
  /** Las fotos con su frase (por defecto, las de Astrología). */
  pasos?: PasoCamino[];
  /** Título de la sección: {es, en}. Por defecto el de Astrología. */
  titulo?: { es: string; en: string };
  /** Color de letra, bordes y barra (el de la página donde va). */
  color?: string;
  /** Color del fundido de abajo de las miniaturas (el del fondo de la página). */
  fundido?: string;
}) {
  const t = useT();
  const { idioma } = useIdioma();
  const [sel, setSel] = useState(0);
  if (pasos.length === 0) return null;
  const en = idioma === "en";
  const actual = pasos[sel];
  const resto = pasos.map((p, i) => ({ p, i })).filter(({ i }) => i !== sel);

  return (
    <Flex direction="column" w="100%" maxW="1180px" mx="auto" gap={{ base: 8, md: 12 }} color={color} fontFamily="'EB Garamond', serif">
      <TituloSeccion color={color}>{titulo ? (en ? titulo.en : titulo.es) : t("astroCamino.titulo")}</TituloSeccion>

      <Flex direction={{ base: "column", md: "row" }} gap={{ base: 6, md: 10 }} align={{ base: "stretch", md: "flex-start" }}>
        {/* La elegida, en grande, con su frase. */}
        <Flex direction="column" flex="1" minW={0} gap={{ base: 4, md: 5 }} align="center">
          <FotoViva key={actual.foto} desde="centro" radio="16px" border={`1.5px solid ${color}99`} bg={`${color}14`} lineHeight={0} maxW="100%">
            <Image src={actual.foto} alt="" display="block" w="auto" h="auto" maxW="100%" maxH={{ base: "420px", md: "400px" }} objectFit="contain" />
          </FotoViva>
          <Text key={`f${sel}`} textAlign="center" fontSize={{ base: "lg", md: "2xl" }} lineHeight="1.5" maxW="680px">
            <PalabrasVivas texto={en ? actual.frase.en : actual.frase.es} cursivas total={1} retraso={0.3} />
          </Text>
        </Flex>

        {/* El resto, en pequeño: columna a la derecha; en móvil, fila debajo. */}
        {resto.length > 0 && (
          <ZonaScroll color={color} fundido={fundido} w={{ base: "100%", md: "320px" }} maxH={{ base: "230px", md: "400px" }}>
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
                border={`1.5px solid ${color}99`}
                cursor="pointer"
                opacity={0.85}
                transition="transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease"
                _hover={{ transform: "translateY(-3px)", opacity: 1 }}
                _focusVisible={focoBlanco}
              >
                <Image src={p.foto} alt="" w="100%" h="100%" objectFit="cover" />
              </Box>
            ))}
          </ZonaScroll>
        )}
      </Flex>
    </Flex>
  );
}

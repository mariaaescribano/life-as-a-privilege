import React, { useEffect, useRef, useState } from "react";
import { Box, Flex, Text, type BoxProps } from "@chakra-ui/react";
import { ZODIAC_SIGNS, type Cuerpo } from "../astrologiaData";
import { useNombresAstro } from "../astrologiaNombres";
import { Glifo, GlifoSigno } from "../Glifo";
import { SpaceBg } from "../SpaceBg";
import { fetchAstroTexto } from "../../../data/astrologiaTextosApi";
import { useT } from "../../../i18n";
import { LetrasVivas } from "../../global/LetrasVivas";
import { PalabrasVivas } from "../../global/PalabrasVivas";
void React;

interface SaberMasModalProps {
  isOpen: boolean;
  onClose: () => void;
  cuerpo: Cuerpo | null;
  signo?: string;
  casa?: number;
  /** Si se indica, el popup muestra SOLO esa faceta (signo o casa). Sin él,
   *  muestra ambas (comportamiento por defecto en Astrología). */
  facet?: "signo" | "casa";
  /** Un solo color para letra, glifos y luz (Astrología: el beige), en vez del color de cada planeta. */
  tinta?: string;
}

/**
 * RAYA FINA — la separación horizontal de la tarjeta: un hilo de 1 px que nace y
 * muere en transparente, con el color del cuerpo encendido en el centro y un
 * halo suave alrededor. Sobre el cielo estrellado no hace de borde, hace de
 * respiración.
 *
 * En un solo sitio porque en cada tarjeta salen hasta TRES: bajo el título, entre
 * el resumen y el texto largo, y antes de las flechas del carrusel. Tienen que
 * ser la misma raya: dos rayas parecidas pero distintas se notan a la primera.
 * Lo único que cambia de una a otra es el aire de alrededor, que se le pasa por
 * fuera (`my` / `mt`).
 */
function RayaFina({ color, ...rest }: { color: string } & BoxProps) {
  return (
    <Box
      h="1px"
      w="60%"
      mx="auto"
      bgGradient={`linear(to-r, transparent, ${color}66, transparent)`}
      boxShadow={`0 0 6px ${color}33`}
      {...rest}
    />
  );
}

/**
 * Renderiza un texto largo como bloque de párrafos. Cada línea en blanco
 * (\n\n) separa párrafos con un margen tight controlado, en vez del enorme
 * hueco que dejaba whiteSpace="pre-wrap" + lineHeight 1.8. Los \n simples
 * dentro de un párrafo se conservan como salto de línea.
 */
/** EL ORDEN DE ENTRADA del popup: primero el título (≈0,8 s), luego las frases destacadas (una cada
 *  0,4 s) y por último el texto. Estos tres números lo fijan. */
const T_TITULO = 0.8;
const PASO_DESTACADAS = 0.4;
const PAUSA_ANTES_DEL_TEXTO = 0.35;

function renderTextoLargo(texto: string, color: string, inicio = 0): React.ReactNode {
  const parrafos = texto.split(/\n\s*\n+/g).map((p) => p.trim()).filter(Boolean);
  return parrafos.map((parrafo, pi) => (
    <Text
      key={pi}
      color={`${color}ee`}
      fontSize={{ base: "md", md: "lg" }}
      lineHeight="1.7"
      whiteSpace="pre-wrap"
      textAlign="center"
      mt={pi === 0 ? 0 : { base: 2.5, md: 3 }}
    >
      {/* Misma entrada que el texto de los cómics: cada palabra se desvela con
          calma; las **negritas** conservan su color. */}
      <PalabrasVivas texto={parrafo} colorNegrita={color} retraso={inicio + pi * 0.3} total={0.9} />
    </Text>
  ));
}

/**
 * Separa el «resumen» (2-3 frases memorables) del cuerpo del texto. La frontera
 * es una línea que contenga solo `---`. Todo lo anterior es el resumen, todo lo
 * posterior el texto completo. Si no hay marcador, no hay resumen y el texto se
 * muestra entero como siempre (retrocompatible).
 */
function splitResumen(texto: string): { resumen: string | null; cuerpo: string } {
  const m = texto.match(/^[ \t]*---[ \t]*$/m);
  if (!m || m.index == null) return { resumen: null, cuerpo: texto };
  const resumen = texto.slice(0, m.index).trim();
  const cuerpo = texto.slice(m.index + m[0].length).trim();
  return { resumen: resumen || null, cuerpo };
}

/** Renderiza el resumen como frases destacadas (una por línea), memorables. */
function renderResumen(resumen: string, color: string): React.ReactNode {
  const lineas = resumen.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  return lineas.map((linea, i) => (
    <Text
      key={i}
      color={color}
      fontSize={{ base: "lg", md: "xl" }}
      lineHeight="1.55"
      fontWeight="700"
      textAlign="center"
      mt={i === 0 ? 0 : { base: 2, md: 2.5 }}
    >
      <PalabrasVivas texto={linea} colorNegrita={color} retraso={T_TITULO + i * PASO_DESTACADAS} total={0.7} />
    </Text>
  ));
}

/**
 * Contenido de un arquetipo: si el texto trae resumen (marcador `---`), muestra
 * primero las frases memorables y deja el texto completo detrás de un botón
 * «Seguir leyendo» para que el usuario decida. Sin marcador, texto completo.
 */
function ContenidoArquetipo({ texto, color }: { texto: string; color: string }) {
  const { resumen, cuerpo } = splitResumen(texto);

  // Sin resumen: el texto entra justo después del título.
  if (!resumen) return <Box>{renderTextoLargo(texto, color, T_TITULO)}</Box>;
  const nDestacadas = resumen.split(/\n+/).map((l) => l.trim()).filter(Boolean).length;
  const inicioTexto = T_TITULO + nDestacadas * PASO_DESTACADAS + PAUSA_ANTES_DEL_TEXTO;

  // Se muestra TODO desplegado desde el principio (resumen + texto completo);
  // ya no hay botón «Seguir leyendo».
  return (
    <Flex direction="column" align="center">
      <Box w="100%">{renderResumen(resumen, color)}</Box>

      {cuerpo && (
        <>
          <RayaFina color={color} my={{ base: 5, md: 6 }} />
          <Box w="100%">{renderTextoLargo(cuerpo, color, inicioTexto)}</Box>
        </>
      )}
    </Flex>
  );
}

export function SaberMasModal({ isOpen, onClose, cuerpo, signo, casa, facet, tinta }: SaberMasModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useT();
  const n = useNombresAstro();

  // Textos: se piden al back (tabla astrologia_textos), con fallback al archivo
  // estático mientras la celda no esté sembrada. `cargando` mientras llega.
  const [textoSigno, setTextoSigno] = useState<string | null>(null);
  const [textoCasa, setTextoCasa] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  // Índice del carrusel: cuando el popup muestra DOS facetas (signo + casa), no
  // las apilamos en una lista, sino que se leen de una en una con las flechas.
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!isOpen || !cuerpo) return;
    const verSignoE = facet !== "casa";
    const verCasaE = cuerpo.conCasa && facet !== "signo";
    let cancel = false;
    setCargando(true);
    setTextoSigno(null);
    setTextoCasa(null);
    (async () => {
      const [ts, tc] = await Promise.all([
        verSignoE && signo ? fetchAstroTexto(cuerpo.key, "signo", signo) : Promise.resolve(null),
        verCasaE && casa != null ? fetchAstroTexto(cuerpo.key, "casa", String(casa)) : Promise.resolve(null),
      ]);
      if (cancel) return;
      setTextoSigno(ts);
      setTextoCasa(tc);
      setCargando(false);
    })();
    return () => { cancel = true; };
    // `n.idioma` en las dependencias: el texto del arquetipo depende del idioma
    // activo, así que al cambiarlo hay que volver a resolverlo.
  }, [isOpen, cuerpo?.key, signo, casa, facet, n.idioma]);

  // Al abrir / cambiar de cuerpo, vuelve al inicio del contenido y al 1er slide.
  useEffect(() => {
    if (isOpen) setSlideIdx(0);
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [isOpen, cuerpo?.key]);

  // Bloquea el scroll del body mientras el modal esté abierto: el usuario solo
  // puede hacer scroll dentro del popup, la página de detrás se queda quieta.
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    // Compensa el ancho del scrollbar para evitar el "salto" lateral del layout.
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [isOpen]);

  if (!isOpen || !cuerpo) return null;

  const color = tinta ?? cuerpo.color;
  const signoData = signo ? ZODIAC_SIGNS.find((s) => s.name === signo) : null;
  // Qué bloques mostrar (si llega `facet`, sólo uno).
  const verSigno = facet !== "casa";
  const verCasa = cuerpo.conCasa && facet !== "signo";

  // ── Bloques de contenido (signo / casa) como slides del carrusel ──
  const bloqueSigno = signoData ? (
    <Flex direction="column" gap={4}>
      <Flex align="center" justify="center" gap={3} flexWrap="wrap">
        <Glifo symbol={cuerpo.symbol} color={color} size={36} />
        <Text
          color={color}
          fontSize={{ base: "xl", md: "2xl" }}
          fontWeight="700"
          letterSpacing="0.04em"
        >
          <LetrasVivas texto={`${n.cuerpo(cuerpo.key)} ${n.idioma === "en" ? "in" : "en"}`} entrada onda={false} pasoEntrada={0.03} retraso={0.15} />
        </Text>
        <GlifoSigno nombre={signoData.name} color={color} size={28} />
        <Text
          color={color}
          fontSize={{ base: "xl", md: "2xl" }}
          fontWeight="700"
          letterSpacing="0.04em"
        >
          <LetrasVivas texto={n.signo(signoData.name)} entrada onda={false} pasoEntrada={0.03} retraso={0.15} />
        </Text>
      </Flex>

      {/* Raya bajo el título: el título deja de ser una línea más del bloque y
          pasa a ser el encabezado de la tarjeta. Es LA MISMA raya que la de
          abajo, y con el mismo aire: el `gap={4}` del Flex ya pone 16 px a cada
          lado, así que el `my` solo añade los 4-8 px que faltan para igualar los
          20 (base) y 24 (md) de `ContenidoArquetipo`. */}
      <RayaFina color={color} my={{ base: 1, md: 2 }} />
      {cargando ? (
        <Text color={`${color}aa`} fontSize="sm" fontStyle="italic" textAlign="center">{t("comun.cargando")}</Text>
      ) : textoSigno ? (
        <ContenidoArquetipo texto={textoSigno} color={color} />
      ) : (
        <Text color={`${color}99`} fontSize="sm" fontStyle="italic" textAlign="center">
          {t("metodo.astro.textoNoDisponible", { arquetipo: n.enSigno(cuerpo.key, signoData.name) })}
        </Text>
      )}
    </Flex>
  ) : (
    <Flex align="center" justify="center" gap={3}>
      <Glifo symbol={cuerpo.symbol} color={color} size={36} />
      <Text color={`${color}aa`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic">
        {n.cuerpo(cuerpo.key)} — {t("metodo.astro.signoSinElegir")}
      </Text>
    </Flex>
  );

  const bloqueCasa = casa != null ? (
    <Flex direction="column" gap={4}>
      <Flex align="center" justify="center" gap={3} flexWrap="wrap">
        <Glifo symbol={cuerpo.symbol} color={color} size={36} />
        <Text
          color={color}
          fontSize={{ base: "xl", md: "2xl" }}
          fontWeight="700"
          letterSpacing="0.04em"
        >
          <LetrasVivas texto={n.enCasa(cuerpo.key, casa)} entrada onda={false} pasoEntrada={0.03} retraso={0.15} />
        </Text>
      </Flex>

      {/* Raya bajo el título: el título deja de ser una línea más del bloque y
          pasa a ser el encabezado de la tarjeta. Es LA MISMA raya que la de
          abajo, y con el mismo aire: el `gap={4}` del Flex ya pone 16 px a cada
          lado, así que el `my` solo añade los 4-8 px que faltan para igualar los
          20 (base) y 24 (md) de `ContenidoArquetipo`. */}
      <RayaFina color={color} my={{ base: 1, md: 2 }} />
      {cargando ? (
        <Text color={`${color}aa`} fontSize="sm" fontStyle="italic" textAlign="center">{t("comun.cargando")}</Text>
      ) : textoCasa ? (
        <ContenidoArquetipo texto={textoCasa} color={color} />
      ) : (
        <Text color={`${color}99`} fontSize="sm" fontStyle="italic" textAlign="center">
          {t("metodo.astro.textoNoDisponible", { arquetipo: n.enCasa(cuerpo.key, casa) })}
        </Text>
      )}
    </Flex>
  ) : (
    <Flex align="center" justify="center" gap={3}>
      <Glifo symbol={cuerpo.symbol} color={color} size={36} />
      <Text color={`${color}aa`} fontSize={{ base: "lg", md: "xl" }} fontStyle="italic">
        {n.cuerpo(cuerpo.key)} — {t("metodo.astro.casaSinElegir")}
      </Text>
    </Flex>
  );

  // Slides visibles según lo que toque mostrar. Con dos, se navegan con flechas.
  const slides: { key: "signo" | "casa"; label: string; node: React.ReactNode }[] = [];
  if (verSigno) slides.push({ key: "signo", label: n.palabraSigno(), node: bloqueSigno });
  if (verCasa) slides.push({ key: "casa", label: n.palabraCasa(), node: bloqueCasa });
  const multi = slides.length > 1;
  const idx = Math.min(slideIdx, slides.length - 1);
  const irSlide = (n: number) => {
    setSlideIdx(((n % slides.length) + slides.length) % slides.length);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={500}
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 4, md: 10 }}
      py={{ base: 6, md: 10 }}
      bg="rgba(0,0,0,0.82)"
      sx={{
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        "@keyframes astroVelo": { from: { opacity: 0 }, to: { opacity: 1 } },
        animation: "astroVelo 0.35s ease-out both",
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
      onClick={onClose}
    >
      <Box
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        position="relative"
        w="100%"
        maxW="620px"
        sx={{
          "@keyframes astroPopup": {
            from: { opacity: 0, transform: "translateY(18px) scale(0.965)", filter: "blur(6px)" },
            to: { opacity: 1, transform: "none", filter: "none" },
          },
          animation: "astroPopup 0.6s cubic-bezier(0.22,1,0.36,1) both",
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}

        // Tamaño FIJO e igual para TODOS los popups del recorrido (arquetipos,
        // sol/luna/ascendente, planetas, casas, aspectos): misma anchura (620) y
        // misma altura (560) en escritorio, pase lo que pase con el contenido;
        // el texto que sobra hace scroll vertical dentro. Móvil (base) sin tocar.
        h={{ base: "calc(100dvh - 48px)", md: "560px" }}
        maxH={{ base: "calc(100dvh - 48px)", md: "calc(100vh - 80px)" }}
        borderRadius="2xl"
        overflow="hidden"
        border={`1px solid ${color}66`}
        boxShadow={`0 0 32px ${color}55, 0 0 80px ${color}28, 0 12px 60px rgba(0,0,0,0.6)`}
        fontFamily="'EB Garamond', serif"
        display="flex"
        flexDirection="column"
      >
        <SpaceBg overlay="rgba(8,13,30,0.38)" quieto />

        {/* X cerrar */}
        <Box
          position="absolute"
          top={3}
          right={3}
          zIndex={3}
          as="button"
          onClick={onClose}
          w="36px"
          h="36px"
          borderRadius="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg="rgba(0,0,0,0.6)"
          border={`1px solid ${color}66`}
          color={color}
          cursor="pointer"
          transition="all 0.15s"
          boxShadow={`0 0 14px ${color}44`}
          _hover={{ bg: "rgba(0,0,0,0.85)", borderColor: color, boxShadow: `0 0 22px ${color}88` }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="14" viewBox="0 -960 960 960" width="14" fill="currentColor">
            <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
          </svg>
        </Box>

        <Box
          ref={scrollRef}
          position="relative"
          zIndex={1}
          px={{ base: 6, md: 10 }}
          py={{ base: 8, md: 10 }}
          flex="1 1 auto"
          overflowY="auto"
          sx={{
            scrollbarWidth: "thin",
            scrollbarColor: `${color}55 transparent`,
            "&::-webkit-scrollbar": { width: "8px" },
            "&::-webkit-scrollbar-track": { background: "transparent" },
            "&::-webkit-scrollbar-thumb": {
              background: `${color}55`,
              borderRadius: "8px",
            },
            "&::-webkit-scrollbar-thumb:hover": { background: `${color}99` },
          }}
        >

          {/* Slide actual del carrusel (signo o casa) */}
          <React.Fragment key={`${cuerpo.key}-${signo ?? ""}-${casa ?? ""}-${slides[idx]?.key}`}>
            {slides[idx]?.node}
          </React.Fragment>

          {/* Navegación del carrusel — solo cuando hay dos facetas (signo + casa).
              Se lee una, y con el botón se pasa a la siguiente (y se puede volver). */}
          {multi && (
            <>
            {/* Raya horizontal que separa el texto de la navegación */}
            <RayaFina color={color} mt={{ base: 7, md: 8 }} />
            <Flex align="center" justify="center" gap={4} mt={{ base: 5, md: 6 }}>
              <Box
                as="button"
                onClick={() => irSlide(idx - 1)}
                w="42px"
                h="42px"
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                bg="rgba(0,0,0,0.35)"
                border={`1px solid ${color}66`}
                color={color}
                cursor="pointer"
                transition="all 0.18s"
                boxShadow={`0 0 12px ${color}33`}
                _hover={{ bg: "rgba(0,0,0,0.6)", borderColor: color, boxShadow: `0 0 20px ${color}66` }}
                aria-label={t("comun.anterior")}
              >
                <Text fontSize="2xl" lineHeight="1">‹</Text>
              </Box>

              {/* Puntos + etiqueta del slide */}
              <Flex direction="column" align="center" gap={1.5}>
                <Flex align="center" gap={2}>
                  {slides.map((s, i) => (
                    <Box
                      key={s.key}
                      as="button"
                      onClick={() => irSlide(i)}
                      w={i === idx ? "22px" : "8px"}
                      h="8px"
                      borderRadius="full"
                      bg={i === idx ? color : `${color}44`}
                      cursor="pointer"
                      transition="all 0.22s"
                      boxShadow={i === idx ? `0 0 10px ${color}aa` : "none"}
                      aria-label={s.label}
                    />
                  ))}
                </Flex>
                <Text color={`${color}cc`} fontSize="xs" letterSpacing="0.12em" textTransform="uppercase" fontWeight="600">
                  {slides[idx]?.label} · {idx + 1}/{slides.length}
                </Text>
              </Flex>

              <Box
                as="button"
                onClick={() => irSlide(idx + 1)}
                w="42px"
                h="42px"
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
                bg="rgba(0,0,0,0.35)"
                border={`1px solid ${color}66`}
                color={color}
                cursor="pointer"
                transition="all 0.18s"
                boxShadow={`0 0 12px ${color}33`}
                _hover={{ bg: "rgba(0,0,0,0.6)", borderColor: color, boxShadow: `0 0 20px ${color}66` }}
                aria-label={t("comun.siguiente")}
              >
                <Text fontSize="2xl" lineHeight="1">›</Text>
              </Box>
            </Flex>
            </>
          )}

        </Box>
      </Box>
    </Box>
  );
}

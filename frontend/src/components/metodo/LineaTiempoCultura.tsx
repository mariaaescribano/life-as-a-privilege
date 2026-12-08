import React, { useEffect, useRef, useState } from "react";
import { TEXTO_PAGINA } from "../../GlobalVariables";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { CulturaLoader } from "./comicLoaders";
import { precargarImagenes } from "../../hooks/usePrecargarImagenes";

// Item genérico de la línea de tiempo. Sirve tanto para las ERAS (con época)
// como para los SUB-HITOS de una era (solo título, sin fecha). Por eso `anio`
// es opcional: si no viene, no se pinta la línea de la fecha.
export interface TimelineHito {
  key: string;
  titulo: string;
  anio?: string;
  foto?: string;
}

// ─────────────────────────────────────────────────────────────────────────
// Línea de tiempo de Cultura. Dos presentaciones según el dispositivo:
//
//   · ESCRITORIO: fila horizontal de círculos con su línea. Se muestran como
//     máximo 6 a la vez (si hay menos, esos); con las FLECHAS (debajo de la
//     línea, centradas) se pasa a los 6 siguientes/anteriores. Sin scroll.
//
//   · MÓVIL: lista VERTICAL (círculo a la izquierda + título a la derecha). Se
//     cargan de 6 en 6 según se hace scroll hacia abajo (scroll infinito), así
//     las fotos nuevas se piden solo cuando hacen falta.
// ─────────────────────────────────────────────────────────────────────────

const POR_PAGINA = 6;

/** Las fotos de una tanda de hitos, listas para precargar. */
const fotosDe = (hitos: TimelineHito[]): Array<string | null> =>
  hitos.map((h) => (h.foto ? encodeURI(h.foto) : null));

/**
 * La espera de Cultura (la flor de la Vida) mientras llegan las fotos de la
 * tanda siguiente. En blanco: va sobre el turquesa de la página.
 *
 * `minH` con las mismas medidas que el círculo para que el hueco no cambie de
 * alto al entrar y salir la espera, y la fila no dé un salto.
 */
function EsperaCultura({ minH }: { minH?: Record<string, string> | string }) {
  return (
    <Flex w="100%" minH={minH} align="center" justify="center" py={minH ? 0 : 6}>
      <CulturaLoader color={TEXTO_PAGINA} />
    </Flex>
  );
}

/**
 * Precarga bajo demanda: devuelve `cargando` y una función para pedir una tanda
 * de fotos y hacer algo CUANDO ya están todas.
 *
 * La gracia es que lo nuevo no se pinta hasta entonces: antes, al pasar de
 * página, los seis círculos siguientes aparecían de golpe y sus fotos se iban
 * rellenando una a una (o se quedaban en el corazón de reserva un rato). Ahora
 * sale la espera de Cultura y, cuando están, aparece la tanda entera hecha.
 *
 * El `token` descarta las respuestas viejas: si se pulsa la flecha dos veces
 * seguidas, solo se pinta la última tanda pedida (y nada si el componente ya se
 * ha desmontado).
 */
function usePrecargaPorTandas() {
  const [cargando, setCargando] = useState(false);
  const token = useRef(0);
  const vivo = useRef(true);
  // ⚠ Hay que volver a poner `true` al montar: con React.StrictMode (desarrollo)
  // el efecto se monta, se limpia y se vuelve a montar, y si solo se apagaba en
  // la limpieza `vivo` se quedaba en false PARA SIEMPRE → al pasar de página las
  // fotos cargaban pero el resultado se descartaba y la espera no terminaba.
  useEffect(() => {
    vivo.current = true;
    return () => { vivo.current = false; };
  }, []);

  const pedir = (fotos: Array<string | null>, alEstarListas: () => void) => {
    const mio = ++token.current;
    setCargando(true);
    void precargarImagenes(fotos).then(() => {
      if (!vivo.current || mio !== token.current) return;
      alEstarListas();
      setCargando(false);
    });
  };

  return { cargando, pedir };
}

// Círculo con la foto del hito (o un marcador si aún no hay foto). Es solo la
// parte visual: el click lo gestiona quien lo envuelve (para no anidar botones).
function CirculoVisual({
  hito,
  tinta,
  bg,
  size,
  iconSize,
  lazy = false,
}: {
  hito: TimelineHito;
  tinta: string;
  bg: string;
  size: Record<string, string> | string;
  iconSize: Record<string, string> | string;
  lazy?: boolean;
}) {
  const [imgErr, setImgErr] = useState(false);
  const hayFoto = !!hito.foto && !imgErr;
  return (
    <Box
      position="relative"
      zIndex={1}
      flexShrink={0}
      w={size}
      // El alto sale del ancho (`aspect-ratio`) y no de un `h` fijo: así el
      // círculo puede ser fluido (`100%` del hueco) sin dejar de ser redondo.
      sx={{ aspectRatio: "1 / 1" }}
      borderRadius="full"
      overflow="hidden"
      bg={bg}
      // Filo fino del acento de Cultura: recorta la foto contra el turquesa sin
      // convertirse en un marco. Discreto a propósito — 1,5px al 40 %.
      border={`1.5px solid ${tinta}66`}
      boxShadow={`0 0 18px ${tinta}55, 0 0 40px ${tinta}22`}
      // Al pasar el puntero por el botón que lo envuelve (role="group"), el
      // filo y el halo se ENCIENDEN: la foto responde, no solo se agranda.
      transition="box-shadow 0.35s ease, border-color 0.35s ease"
      _groupHover={{
        borderColor: `${tinta}dd`,
        boxShadow: `0 0 26px ${tinta}99, 0 0 60px ${tinta}44`,
      }}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      {hayFoto ? (
        <Image src={encodeURI(hito.foto!)} alt={hito.titulo} w="100%" h="100%" objectFit="cover"
               loading={lazy ? "lazy" : undefined} onError={() => setImgErr(true)} />
      ) : (
        // Marcador mientras no hay foto: un corazón suave con el acento.
        <Box
          as="svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 -960 960 960"
          w={iconSize}
          h={iconSize}
          fill={`${tinta}aa`}
          style={{ filter: `drop-shadow(0 0 8px ${tinta}66)` }}
        >
          <path d="m480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Z" />
        </Box>
      )}
    </Box>
  );
}

// Los textos de la línea van sobre el turquesa de la página (fuera de cajas), así
// que van en BLANCO con glow blanco: la sombra oscura ensuciaba, y el menta del
// acento apenas contrasta con el turquesa. Al pasar el puntero por su círculo
// (role="group") el glow se enciende y el texto se levanta un pelo.
const GLOW_TEXTO = "none"; // fuera de las cajas: sin sombra ni halo
const GLOW_TEXTO_HOVER = "none";
const GLOW_ANIO = "none";

// Etiqueta (título + año) de un círculo en la vista de ESCRITORIO: va fuera del
// círculo, alternando arriba/abajo de la línea para que respire. Entra un rato
// DESPUÉS de su círculo (), subiendo y enfocándose.
function Etiqueta({ hito, arriba, delay }: { hito: TimelineHito; arriba: boolean; delay: number }) {
  return (
    <Box
      position="absolute"
      left="50%"
      transform="translateX(-50%)"
      w={{ md: "140px", lg: "150px" }}
      textAlign="center"
      pointerEvents="none"
      {...(arriba ? { bottom: "calc(100% + 16px)" } : { top: "calc(100% + 16px)" })}
    >
      <Box
        transition="transform 0.3s cubic-bezier(0.22,1,0.36,1)"
        _groupHover={{ transform: "translateY(-2px) scale(1.04)" }}
        sx={{
          animation: `etiquetaCulturaIn 0.6s cubic-bezier(0.22,1,0.36,1) ${delay}s backwards`,
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}
      >
        <Text
          color={TEXTO_PAGINA}
          fontSize={{ md: "sm", lg: "md" }}
          fontWeight="700"
          lineHeight="1.25"
          letterSpacing="0.02em"
          textShadow={GLOW_TEXTO}
          transition="text-shadow 0.3s ease"
          _groupHover={{ textShadow: GLOW_TEXTO_HOVER }}
        >
          {hito.titulo}
        </Text>
        {hito.anio && (
          <Text
            color={TEXTO_PAGINA} opacity={0.85}
            fontSize={{ md: "xs", lg: "sm" }}
            fontStyle="italic"
            letterSpacing="0.04em"
            mt={0.5}
            textShadow={GLOW_ANIO}
          >
            {hito.anio}
          </Text>
        )}
      </Box>
    </Box>
  );
}

// Flecha de paginación (chip circular con el acento). Van DEBAJO de la línea,
// centradas. Deshabilitada = no hay más por ese lado.
function FlechaNav({
  dir,
  tinta,
  bg,
  onClick,
  disabled,
}: {
  dir: "izq" | "der";
  tinta: string;
  bg: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <Box
      as="button"
      aria-label={dir === "izq" ? "Anteriores" : "Siguientes"}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      display="flex"
      alignItems="center"
      justifyContent="center"
      w={{ base: "44px", md: "48px" }}
      h={{ base: "44px", md: "48px" }}
      borderRadius="full"
      bg={bg}
      boxShadow={disabled ? "none" : `0 0 14px ${tinta}55, 0 2px 10px rgba(0,0,0,0.4)`}
      opacity={disabled ? 0.4 : 1}
      cursor={disabled ? "not-allowed" : "pointer"}
      transition="all 0.2s ease"
      _hover={disabled ? undefined : { transform: "scale(1.08)", boxShadow: `0 0 22px ${tinta}88, 0 2px 10px rgba(0,0,0,0.45)` }}
      _active={disabled ? undefined : { transform: "scale(1.02)" }}
    >
      <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"
           w={{ base: "24px", md: "26px" }} h={{ base: "24px", md: "26px" }} fill={tinta}
           style={{ filter: disabled ? undefined : `drop-shadow(0 0 5px ${tinta}66)` }}>
        {dir === "izq"
          ? <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          : <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />}
      </Box>
    </Box>
  );
}

// ── Vista ESCRITORIO: 6 círculos por página + flechas de paginación abajo ─────
function TimelineDesktop({
  hitos,
  tinta,
  bg,
  onSelect,
}: {
  hitos: TimelineHito[];
  tinta: string;
  bg: string;
  onSelect: (key: string) => void;
}) {
  const [pagina, setPagina] = useState(0);
  const { cargando, pedir } = usePrecargaPorTandas();
  const totalPaginas = Math.max(1, Math.ceil(hitos.length / POR_PAGINA));
  const paginaSeg = Math.min(pagina, totalPaginas - 1);
  const visibles = hitos.slice(paginaSeg * POR_PAGINA, paginaSeg * POR_PAGINA + POR_PAGINA);

  // Pasar de tanda: primero se traen las fotos (con la espera de Cultura en el
  // hueco de la fila) y solo cuando están todas se cambia de página. Así los
  // círculos nuevos salen ya con su foto puesta, nunca a medio hacer.
  const irAPagina = (objetivo: number) => {
    const destino = Math.min(Math.max(0, objetivo), totalPaginas - 1);
    if (destino === paginaSeg || cargando) return;
    const tanda = hitos.slice(destino * POR_PAGINA, destino * POR_PAGINA + POR_PAGINA);
    pedir(fotosDe(tanda), () => setPagina(destino));
  };

  // TOPE del círculo, no su tamaño: los seis se reparten el ancho de la fila y
  // solo llegan hasta aquí. Antes eran medidas FIJAS y no encogían, así que en
  // cuanto la ventana no daba de sí (a 992px faltaban 100px, a 1280 faltaban
  // 36) la fila se salía y el primer círculo aparecía cortado. Ahora el tope
  // sube —son más grandes donde hay sitio— y donde no lo hay, se ajustan solos.
  const size = { base: "110px", md: "110px", lg: "154px", xl: "166px" };
  const iconSize = { base: "39px", md: "39px", lg: "52px", xl: "56px" };

  return (
    <Flex align="center" w="100%" gap={{ md: 3, lg: 5 }}>
      {/* Flecha de la izquierda: a un lado de la fila, a la altura de los círculos. */}
      {totalPaginas > 1 && (
        <Box flexShrink={0}>
          <FlechaNav dir="izq" tinta={tinta} bg={bg} disabled={cargando || paginaSeg === 0}
                     onClick={() => irAPagina(paginaSeg - 1)} />
        </Box>
      )}
      {/* Fila de círculos con su línea. py deja hueco para las etiquetas. */}
      <Box flex="1" minW={0} position="relative" py={{ md: "96px", lg: "104px" }}>
        {/* Mientras llegan las fotos de la tanda siguiente, en el hueco de la
            fila solo está la espera de Cultura: ni los círculos nuevos, ni la
            línea, ni las etiquetas. */}
        {cargando ? (
          <EsperaCultura minH={size} />
        ) : (
        /* Hueco y márgenes justos: cada píxel que se quita aquí se lo lleva el
           diámetro de los círculos, que es lo que se quiere ver.
           `key` por tanda: al pasar de página, la coreografía de entrada (la
           línea que se dibuja + los círculos brotando uno a uno) se repite. */
        <Flex key={`tanda-${paginaSeg}`} position="relative" align="center" justify="center"
              gap={{ base: 4, md: 4, lg: 4, xl: 5 }} px={{ base: 4, md: 4, lg: 2, xl: 4 }}
              sx={{
                // Coreografía de entrada. `backwards` y no `both`: al acabar,
                // la animación suelta el `transform` y el hover (scale) de cada
                // botón vuelve a mandar.
                "@keyframes lineaCulturaIn": {
                  from: { opacity: 0, transform: "translateY(-50%) scaleX(0)" },
                  to: { opacity: 1, transform: "translateY(-50%) scaleX(1)" },
                },
                "@keyframes etiquetaCulturaIn": {
                  from: { opacity: 0, transform: "translateY(8px)", filter: "blur(4px)" },
                  to: { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
                },
                "@keyframes hitoCulturaIn": {
                  from: { opacity: 0, transform: "scale(0.55)" },
                  to: { opacity: 1, transform: "scale(1)" },
                },
                // Vida PERPETUA (tras la entrada): cada círculo flota con un
                // vaivén lento y desfasado del vecino, y por la línea viaja un
                // destello del acento. Solo transform/opacity (van por GPU).
                "@keyframes culturaVaiven": {
                  "0%, 100%": { transform: "translateY(0px)" },
                  "50%": { transform: "translateY(-7px)" },
                },
                "@keyframes culturaDestello": {
                  from: { transform: "translateX(0)" },
                  to: { transform: "translateX(440%)" },
                },
              }}>
          {/* Línea horizontal que une los círculos (solo si hay más de uno).
              Entra dibujándose desde el centro hacia los lados. */}
          {visibles.length > 1 && (
            <Box
              position="absolute"
              top="50%"
              left={{ base: 6, md: 10 }}
              right={{ base: 6, md: 10 }}
              h="2px"
              transform="translateY(-50%)"
              zIndex={0}
              overflow="hidden"
              style={{
                background: `linear-gradient(90deg, transparent, ${tinta}88 12%, ${tinta}88 88%, transparent)`,
                animation: "lineaCulturaIn 0.9s ease 0.1s backwards",
                transformOrigin: "center",
              }}
            >
              {/* Destello que recorre la línea de punta a punta, en bucle: la
                  línea del tiempo «corre», no es una raya muerta. */}
              <Box
                position="absolute"
                top={0}
                bottom={0}
                left="-30%"
                w="30%"
                sx={{
                  background: `linear-gradient(90deg, transparent, ${tinta}e6, transparent)`,
                  animation: "culturaDestello 5s linear 1.4s infinite",
                  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                }}
              />
            </Box>
          )}

          {visibles.map((hito, i) => (
            <Box
              as="button"
              key={hito.key}
              onClick={() => onSelect(hito.key)}
              // `role="group"`: al pasar el puntero se encienden el filo y el
              // halo del círculo (los `_groupHover` de CirculoVisual).
              role="group"
              position="relative"
              // Reparto a partes iguales del ancho de la fila, con `size` de
              // tope. `minW={0}` es imprescindible: sin él, el mínimo
              // automático de flex impediría encoger y volveríamos al recorte.
              flex="1 1 0"
              minW={0}
              maxW={size}
              display="flex"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              transition="transform 0.22s ease"
              _hover={{ transform: "scale(1.06)" }}
              _active={{ transform: "scale(1.02)" }}
              // Cada círculo brota después del anterior (pop con rebote suave).
              style={{ animation: `hitoCulturaIn 0.55s cubic-bezier(0.34,1.56,0.64,1) ${0.15 + i * 0.12}s backwards` }}
            >
              <Etiqueta hito={hito} arriba={i % 2 === 0} delay={0.5 + i * 0.12} />
              {/* Vaivén perpetuo SOLO del círculo (la etiqueta se queda quieta,
                  que es texto y se lee). Cada uno con su ritmo y su desfase,
                  para que la fila respire en vez de botar al unísono. Arranca
                  cuando la coreografía de entrada ya ha terminado. */}
              <Box
                w="100%"
                sx={{
                  animation: `culturaVaiven ${5.2 + (i % 3) * 0.9}s ease-in-out ${0.9 + i * 0.45}s infinite`,
                  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                }}
              >
                {/* `100%`: el círculo llena el hueco que le ha tocado al botón,
                    que es quien lleva el tope. */}
                <CirculoVisual hito={hito} tinta={tinta} bg={bg} size="100%" iconSize={iconSize} />
              </Box>
            </Box>
          ))}
        </Flex>
        )}
      </Box>

      {/* Flecha de la derecha. Apagadas las dos mientras se cargan las fotos: si no, se podrían encolar tandas. */}
      {totalPaginas > 1 && (
        <Box flexShrink={0}>
          <FlechaNav dir="der" tinta={tinta} bg={bg} disabled={cargando || paginaSeg >= totalPaginas - 1}
                     onClick={() => irAPagina(paginaSeg + 1)} />
        </Box>
      )}
    </Flex>
  );
}

// ── Vista MÓVIL: lista vertical en zigzag (foto a la derecha, la de abajo a la izquierda…) con scroll infinito ─
function TimelineMovil({
  hitos,
  tinta,
  bg,
  onSelect,
}: {
  hitos: TimelineHito[];
  tinta: string;
  bg: string;
  onSelect: (key: string) => void;
}) {
  // Empezamos mostrando la primera «ronda»; al llegar al final (sentinela) se
  // añaden otros tantos, y así sus fotos se cargan solo al ir bajando.
  const [visibles, setVisibles] = useState(Math.min(POR_PAGINA, hitos.length));
  const sentinelaRef = useRef<HTMLDivElement>(null);
  const { cargando, pedir } = usePrecargaPorTandas();

  useEffect(() => {
    if (visibles >= hitos.length) return;
    const el = sentinelaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || cargando) return;
        // La tanda siguiente NO se pinta hasta tener sus fotos: mientras llegan,
        // en su sitio está la espera de Cultura. Antes se añadían las filas
        // vacías y las fotos iban cayendo detrás.
        const siguiente = Math.min(visibles + POR_PAGINA, hitos.length);
        pedir(fotosDe(hitos.slice(visibles, siguiente)), () => setVisibles(siguiente));
      },
      { rootMargin: "240px" },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibles, hitos.length, cargando]);

  return (
    <Flex direction="column" w="100%" maxW="520px" mx="auto" gap={3}
          sx={{
            // Las filas de cada tanda entran en cascada (una tras otra). Solo
            // animan al MONTARSE: las ya visibles no se re-animan al añadir la
            // tanda siguiente. `backwards` para que el hover recupere el mando.
            "@keyframes filaCulturaIn": {
              from: { opacity: 0, transform: "translateY(16px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
            // Vaivén perpetuo de los círculos, más corto que en escritorio
            // (aquí conviven con texto al lado): la lista respira sin marear.
            "@keyframes culturaVaivenMovil": {
              "0%, 100%": { transform: "translateY(0px)" },
              "50%": { transform: "translateY(-4px)" },
            },
          }}>
      {hitos.slice(0, visibles).map((hito, i) => (
        <Flex
          as="button"
          key={hito.key}
          onClick={() => onSelect(hito.key)}
          // `role="group"`: el filo y el halo del círculo se encienden al pasar
          // el puntero, igual que en la vista de escritorio.
          role="group"
          // Zigzag: la foto sale por la derecha en la primera, por la izquierda en la de abajo, y así.
          direction={i % 2 === 0 ? "row-reverse" : "row"}
          align="center"
          gap={4}
          w="100%"
          textAlign={i % 2 === 0 ? "right" : "left"}
          borderRadius="2xl"
          p={2.5}
          transition="all 0.2s ease"
          _hover={{ bg: `${tinta}12`, transform: i % 2 === 0 ? "translateX(-4px)" : "translateX(4px)" }}
          _active={{ transform: "scale(0.99)" }}
          style={{ animation: `filaCulturaIn 0.5s ease ${(i % POR_PAGINA) * 0.09}s backwards` }}
        >
          {/* El vaivén va en un envoltorio y no en el círculo: su animación no
              puede pisar el transform del `_active` de la fila. */}
          <Box
            flexShrink={0}
            sx={{
              animation: `culturaVaivenMovil ${4.6 + (i % 3) * 0.8}s ease-in-out ${0.6 + (i % POR_PAGINA) * 0.4}s infinite`,
              "@media (prefers-reduced-motion: reduce)": { animation: "none" },
            }}
          >
            <CirculoVisual hito={hito} tinta={tinta} bg={bg}
                           size={{ base: "137px" }} iconSize={{ base: "48px" }} lazy />
          </Box>
          <Box flex="1" minW={0}>
            <Text color={TEXTO_PAGINA} fontSize="md" fontWeight="700" lineHeight="1.3"
                  letterSpacing="0.02em" textShadow={GLOW_TEXTO}
                  transition="text-shadow 0.3s ease"
                  _groupHover={{ textShadow: GLOW_TEXTO_HOVER }}>
              {hito.titulo}
            </Text>
            {hito.anio && (
              <Text color={TEXTO_PAGINA} opacity={0.85} fontSize="sm" fontStyle="italic" mt={0.5}
                    textShadow={GLOW_ANIO}>
                {hito.anio}
              </Text>
            )}
          </Box>
        </Flex>
      ))}

      {/* Sentinela: al entrar en pantalla, carga la siguiente tanda. Mientras
          llegan sus fotos, en su sitio está la espera de Cultura. */}
      {visibles < hitos.length && (
        <Box ref={sentinelaRef} w="100%">
          {cargando && <EsperaCultura />}
        </Box>
      )}
    </Flex>
  );
}

// ¿Estamos en móvil? (< md = 48em de Chakra). Vía matchMedia para no renderizar
// las dos vistas a la vez (evita que se pidan fotos de la vista oculta).
function useEsMovil(): boolean | null {
  const [esMovil, setEsMovil] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 47.99em)");
    const on = () => setEsMovil(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return esMovil;
}

export function LineaTiempoCultura({
  hitos,
  tinta,
  bg,
  onSelect,
}: {
  hitos: TimelineHito[];
  tinta: string;
  bg: string;
  onSelect: (key: string) => void;
}) {
  const esMovil = useEsMovil();
  // Mientras no sabemos el tamaño (primer frame), reservamos algo de alto para
  // que no dé un salto al aparecer la vista correcta.
  if (esMovil === null) return <Box w="100%" minH="200px" />;
  return esMovil
    ? <TimelineMovil hitos={hitos} tinta={tinta} bg={bg} onSelect={onSelect} />
    : <TimelineDesktop hitos={hitos} tinta={tinta} bg={bg} onSelect={onSelect} />;
}

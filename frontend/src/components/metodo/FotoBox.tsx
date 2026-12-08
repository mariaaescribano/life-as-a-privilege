import { astrologiaTxt } from "../../GlobalVariables";
import React, { useEffect, useRef, useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { DisciplinaBgLayer } from "../global/DisciplinaBgLayer";
import { MarcaLeido } from "./MarcaLeido";
import { ayurvedaNom, culturaNom, fisiologiaNom, nutricionNom, FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import { useFisioMarmol, MARMOL_FISIO } from "./fisioMarmol";

// Glow suave de la tarjeta, SOLO con el color de la disciplina (`c` = <disc>Txt).
// Antes llevaba capas blancas + menta claro, pero sobre el turquesa del recorrido
// esos halos claros se fundían entre tarjetas y pintaban un "box clarito"; sobre
// los fondos claros (Nutrición) eran invisibles de todos modos. Así que se
// quitan: queda un glow tintado del acento y el turquesa se mantiene limpio.
export const glowSuave = (c: string): string =>
  c === astrologiaTxt ? "none" : "none";

// Glow de la CABECERA (halo blanco + menta suave con el tinte de la disciplina).
// Es el mismo que usa MetodoStepHeader; se centraliza aquí para que TODAS las
// cajas puedan llevar glow (nunca sombra plana) y queden a juego con el header.
export const glowHeader = (c: string): string =>
  c === astrologiaTxt ? "none" : "none";

// Variante más intensa para el hover.
export const glowSuaveHover = (c: string): string =>
  `0 0 20px ${c}3a, 0 0 42px ${c}1e`;

// Variante para «visto» (algo más de color).
export const glowSuaveVisto = (c: string): string =>
  `0 0 16px ${c}40, 0 0 36px ${c}20`;

// ─────────────────────────────────────────────────────────────────────────
// FotoBox — el box POR DEFECTO de las tarjetas con foto (Nutrición y Fisiología:
// grupos de nutrientes, alimentos, moléculas, células, órganos…). Diseño:
//
//   ┌────────────────────┐
//   │       Imagen       │   ← foto a sangre arriba (cover)
//   ├────────────────────┤   ← línea separadora a todo el ancho
//   │ Título             │   ← título abajo, alineado a la izquierda
//   └────────────────────┘
//
// Temático por disciplina: `nom` para el fondo, `tinta` (color del texto/borde)
// y `bg` (color base para el velo del pie). Admite tick de «visto», badge de
// número (secuencias), emoji de reserva y un color de fondo propio de la imagen.
// ─────────────────────────────────────────────────────────────────────────

export function FotoBox({
  titulo,
  foto,
  fotoReserva,
  nom,
  tinta: tintaProp,
  bg,
  onClick,
  visto = false,
  borde,
  numero,
  emoji,
  colorTint,
  aspect = 1,
  glow,
  vivo = false,
  cuadrada = false,
  descripcion,
  lineasDescripcion = 3,
}: {
  titulo: React.ReactNode;
  /** Frase breve bajo el título. Ocupa SIEMPRE el hueco de `lineasDescripcion`
   *  líneas (aunque la frase sea más corta), para que todas las tarjetas de una
   *  rejilla midan lo mismo; si pasa de ahí se corta con puntos suspensivos. */
  descripcion?: string;
  lineasDescripcion?: number;
  foto?: string;
  /** Ilustración de reserva: si `foto` no existe todavía, se pinta esta en su
   *  lugar (mismo espíritu que `srcFallback` en las viñetas del ComicViewer).
   *  Lo usan las tarjetas de constitución de TCM, que estrenan ilustración
   *  propia una a una y mientras tanto enseñan la pintura de su elemento. */
  fotoReserva?: string;
  /** Disciplina para el fondo temático del pie (DisciplinaBgLayer). */
  nom: string;
  /** Color del texto y del borde (el <disc>Txt). */
  tinta: string;
  /** Color base de la disciplina (el <disc>Bg), para el velo del pie. */
  bg: string;
  onClick?: () => void;
  /** Borde de color (p.ej. el <disc>Txt de Fisiología) para que la tarjeta se recorte del fondo. */
  borde?: string;
  /** Marca de «ya visto/descubierto»: tick arriba a la derecha. */
  visto?: boolean;
  /** Número de orden (secuencias, p.ej. la ruta del etanol): badge arriba-izq. */
  numero?: number;
  /** Emoji de reserva si no hay foto (o falla). Si tampoco hay, sale un icono. */
  emoji?: string;
  /** Color de fondo del área de la imagen (p.ej. el color propio del grupo). */
  colorTint?: string;
  /** Relación de aspecto de la imagen (por defecto cuadrada). */
  aspect?: number;
  /** Glow a medida (sustituye al glowSuave por defecto). P.ej. el glow de la
   *  cabecera. Se usa también en hover para que no cambie a otro tono. */
  glow?: string;
  /** Tarjeta VIVA: al pasar el puntero la foto hace un zoom lento, el halo
   *  crece y el título se desplaza un pelo. Va por parámetro (y no por defecto)
   *  porque este box lo comparten Nutrición, Fisiología y Cultura, y de momento
   *  solo Nutrición lo pide. */
  vivo?: boolean;
  /** La tarjeta ENTERA es un cuadrado 1:1 (foto + pie): la foto ocupa lo que sobra del pie. */
  cuadrada?: boolean;
}) {
  // En la portada del cuerpo humano (/disciplina/fisiologia) la tarjeta lleva el mármol y letra turquesa oscuro.
  const marmol = useFisioMarmol() && nom === fisiologiaNom;
  const tinta = marmol ? FONDO_PAGINA_TURQUESA : tintaProp;
  const [imgErr, setImgErr] = useState(false);
  // La foto se enciende con un fundido cuando llega (no aparece de golpe dentro
  // de la caja ya puesta). Con la foto en caché `complete` ya viene a true.
  const [fotoLista, setFotoLista] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // Si la foto no llega (un corte puntual de red, o una respuesta cacheada
  // mala), se reintenta UNA vez con la caché puenteada antes de rendirse: una
  // tarjeta sin foto «a veces» (pasó con la portada de Grasas) queda muy mal y
  // el precio de reintentar es cero. Mismo espíritu que la recarga única de los
  // chunks caídos.
  const [reintento, setReintento] = useState(0);
  // Foto en reserva: si la principal falla (aún no está subida), se pasa a esta.
  const [enReserva, setEnReserva] = useState(false);
  const fotoActiva = enReserva && fotoReserva ? fotoReserva : foto;
  const hayFoto = !!fotoActiva && !imgErr;
  const srcFoto = fotoActiva ? encodeURI(fotoActiva) + (reintento ? `?reintento=${reintento}` : "") : "";
  useEffect(() => {
    setFotoLista(!!imgRef.current?.complete && (imgRef.current?.naturalWidth ?? 0) > 0);
  }, [srcFoto]);
  // Sin líneas (ni borde exterior ni raya separadora): solo el glow define la
  // tarjeta. En Nutrición porque el fondo claro hace cantar cualquier línea; en
  // Cultura y Fisiología porque así se pidió (mantener el glow, quitar los
  // border line).
  const sinLineas = nom === culturaNom || nom === fisiologiaNom;
  // Alimentación: borde chocolate en todas sus tarjetas (pedido por María, dic-2026).
  const bordeChoco = nom === nutricionNom || nom === ayurvedaNom;

  return (
    <Box
      as="button"
      onClick={onClick}
      // `role="group"` habilita los `_groupHover` de la foto y del título: sin
      // él, la tarjeta se levanta pero por dentro no se mueve nada.
      role={vivo ? "group" : undefined}
      textAlign="left"
      position="relative"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      w="100%"
      h={cuadrada ? "auto" : "100%"}
      sx={cuadrada ? { aspectRatio: "1 / 1" } : undefined}
      borderRadius="2xl"
      cursor="pointer"
      fontFamily="'EB Garamond', serif"
      border={borde || nom === fisiologiaNom ? `1.5px solid ${borde ?? bg}` : bordeChoco ? `1.5px solid ${FONDO_PAGINA_TURQUESA}` : marmol ? `1px solid ${tinta}55` : sinLineas ? "none" : (visto ? `1px solid ${tinta}aa` : `1px solid ${tinta}33`)}
      boxShadow={glow ?? (visto ? glowSuaveVisto(tinta) : glowSuave(tinta))}
      transition={vivo
        ? "transform 0.32s cubic-bezier(0.22,1,0.36,1), box-shadow 0.32s ease, border-color 0.22s ease"
        : "all 0.22s ease"}
      _hover={{
        transform: vivo ? "translateY(-6px)" : "translateY(-4px)",
        ...(sinLineas || bordeChoco ? {} : { borderColor: `${tinta}88` }),
        // El refuerzo del hover en modo vivo va en BLANCO, no con la tinta: la
        // tinta de Nutrición (#2b362a) es casi negra y su halo salía como una
        // sombra oscura alrededor de la tarjeta.
        boxShadow: vivo
          ? `${glow ?? glowSuaveHover(tinta)}, 0 0 28px rgba(255,255,255,0.2)`
          : (glow ?? glowSuaveHover(tinta)),
      }}
      _active={{ transform: vivo ? "translateY(-2px) scale(0.985)" : "translateY(-1px)" }}
    >
      {/* Fondo temático de la disciplina (se ve en el pie, bajo el título). */}
      {marmol
        ? <Box position="absolute" inset={0} borderRadius="2xl" bgImage={`url(${MARMOL_FISIO})`} bgSize="cover" bgPosition="center" pointerEvents="none" />
        : <DisciplinaBgLayer nom={nom} borderRadius="2xl" overlay={`${bg}55`} />}

      {/* Marca de «ya leído / visto» (arriba a la derecha). Sale de MarcaLeido:
          es la MISMA marca en todas las tarjetas del recorrido. */}
      {visto && <MarcaLeido tinta={tinta} bg={bg} />}

      {/* Badge de número de orden (arriba a la izquierda). */}
      {numero != null && (
        <Flex position="absolute" top="9px" left="9px" zIndex={2} align="center" justify="center"
              w={{ base: "26px", md: "30px" }} h={{ base: "26px", md: "30px" }} borderRadius="full"
              bg={tinta} color={bg} fontWeight="800" fontSize={{ base: "sm", md: "md" }} lineHeight="1"
              boxShadow={`0 0 10px ${tinta}, 0 1px 4px rgba(0,0,0,0.5)`}>
          {numero}
        </Flex>
      )}

      {/* Imagen a sangre en la parte superior. */}
      <Box position="relative" zIndex={1} w="100%" aspectRatio={cuadrada ? undefined : aspect} overflow="hidden"
           flexShrink={cuadrada ? 1 : 0} flex={cuadrada ? "1 1 0" : undefined} minH={cuadrada ? 0 : undefined} bg={marmol ? `${tinta}12` : (colorTint ?? `${tinta}12`)}
           display="flex" alignItems="center" justifyContent="center">
        {hayFoto ? (
          <Image ref={imgRef} src={srcFoto} alt={typeof titulo === "string" ? titulo : ""} w="100%" h="100%"
                 objectFit="cover"
                 onLoad={() => setFotoLista(true)}
                 opacity={fotoLista ? 1 : 0}
                 onError={() => {
                   if (fotoReserva && !enReserva) { setEnReserva(true); setReintento(0); return; }
                   if (reintento === 0) setReintento(1);
                   else setImgErr(true);
                 }}
                 transition={vivo ? "opacity 0.7s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)" : "opacity 0.7s ease"}
                 _groupHover={vivo ? { transform: "scale(1.07)" } : undefined} />
        ) : emoji ? (
          <Box as="span" fontSize={{ base: "44px", md: "60px" }} lineHeight="1"
               transition={vivo ? "transform 0.45s cubic-bezier(0.22,1,0.36,1)" : undefined}
               _groupHover={vivo ? { transform: "scale(1.12) rotate(-4deg)" } : undefined}>
            {emoji}
          </Box>
        ) : null}
        {/* Brillo que barre la foto al pasar el puntero. */}
        {vivo && hayFoto && (
          <Box position="absolute" inset="0" pointerEvents="none" opacity={0}
               transition="opacity 0.35s ease"
               bgGradient="linear(to-tr, transparent 40%, rgba(255,255,255,0.22) 55%, transparent 70%)"
               _groupHover={{ opacity: 1 }} />
        )}
      </Box>

      {/* Línea separadora a todo el ancho (en Nutrición se omite). */}
      {!sinLineas && (
        <Box position="relative" zIndex={1} h="1px" bg={`${tinta}33`} flexShrink={0} />
      )}

      {/* Pie: título alineado a la izquierda. */}
      <Flex position="relative" zIndex={1} flex={cuadrada ? "0 0 auto" : "1"} direction={descripcion ? "column" : "row"}
            align={descripcion ? "stretch" : "center"} justify={descripcion ? "flex-start" : undefined} gap={descripcion ? 1.5 : 0}
            px={{ base: 3.5, md: 4 }} py={{ base: 3, md: 3.5 }}>
        <Text color={tinta} fontWeight="700" fontSize={descripcion ? { base: "md", md: "xl" } : { base: "sm", md: "md" }} lineHeight="1.25"
              letterSpacing="0.02em" style={{ textShadow: marmol ? "none" : `0 1px 4px ${bg}` }}
              transition={vivo ? "transform 0.3s cubic-bezier(0.22,1,0.36,1)" : undefined}
              _groupHover={vivo ? { transform: "translateX(3px)" } : undefined}>
          {titulo}
        </Text>
        {descripcion && (
          <Text color={tinta} opacity={0.92} fontSize={{ base: "md", md: "lg" }} lineHeight="1.45"
                noOfLines={lineasDescripcion}
                // El hueco de las N líneas va reservado: así todas miden lo mismo.
                minH={`${lineasDescripcion * 1.45}em`}
                style={{ textShadow: `0 1px 4px ${bg}` }}>
            {descripcion}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

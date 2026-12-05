import { BotonCerrarDisciplina } from "./BotonCerrarDisciplina";
import { fondoDeDisciplina, txtDeDisciplina } from "../../utils/fondoDisciplina";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LetrasVivas } from "../global/LetrasVivas";
import { PalabrasVivas } from "../global/PalabrasVivas";
import { useT } from "../../i18n";
import {
  Box,
  Flex,
  IconButton,
  Image,
  ModalBody,
  Text,
  type TextProps,
} from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { comicLoaderPorColor } from "./comicLoaders";
import { ClavesRapidas } from "./ClavesRapidas";
import { AvisoLeida } from "./MarcaLeido";
import { useSinBarraDeScroll } from "../global/sinBarraDeScroll";
import { astrologiaTxt, FONDO_PAGINA_BEIGE } from "../../GlobalVariables";

// Frontend único del cómic: misma vista, misma maquetación, mismas animaciones.
// Lo que varía entre cómics son las viñetas (foto + texto) y las acciones
// (qué hace el botón de "volver" o el tick final).

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

// Entrada «mágica» de la ilustración (`fotoMagica`): sale de una bruma, se enfoca
// y se asienta, sin golpe. Es una animación de montaje (no una transición) para
// que también se vea cuando la foto ya estaba precargada.
const fotoBrota = keyframes`
  from { opacity: 0; filter: blur(14px) brightness(1.4); transform: scale(1.05); }
  to   { opacity: 1; filter: blur(0) brightness(1);      transform: scale(1); }
`;

const twinkle = keyframes`
  0%, 100% { opacity: 0.35; }
  50%      { opacity: 1; }
`;

export interface Vineta {
  src: string;
  /** Ilustración de reserva: si `src` no existe todavía, se pinta esta en su
   *  lugar (en vez del cartel «próximamente»). La usan las páginas
   *  «Profundiza» de Cultura, que van estrenando ilustración propia una a una
   *  y mientras tanto siguen enseñando la del momento al que pertenecen. */
  srcFallback?: string;
  paragraphs: string[];
  /** Encabezado opcional sobre el texto (p.ej. "La Madera genera el Fuego"). */
  titulo?: string;
  /** Las (tres) claves de la viñeta: cajas blancas ENCIMA del texto, para que
   *  quien tenga tres segundos se lleve lo esencial sin leerse la ficha entera.
   *  Mismo bloque que las fichas de Fisiología (ClavesRapidas). */
  claves?: string[];
  /** Cuántos de los PRIMEROS párrafos son frases destacadas (el resumen). Si se indica, la entrada
   *  va por orden: primero el título, luego esas frases y por último el resto del texto. */
  destacadas?: number;
  /** Antetítulo pequeño en mayúsculas sobre el título (p.ej. "Ciclo generador"). */
  eyebrow?: string;
  /** La ilustración de esta viñeta es VERTICAL (9:16). En vez del cuadrado
   *  (desktop) / hero recortado (móvil), se muestra entera y alta: columna
   *  estrecha en desktop y foto completa centrada en móvil. Lo usa la última
   *  viñeta del cómic de estrellas (la tabla periódica). */
  fotoVertical?: boolean;
  /** Color del título de ESTA viñeta (p.ej. el del planeta que se lee: Marte en rojo). Sin él, beige. */
  colorTitulo?: string;
}

const Stars = () => {
  const stars = [
    { top: "12%", left: "8%",  size: 2, delay: "0s" },
    { top: "20%", left: "92%", size: 2, delay: "1.4s" },
    { top: "38%", left: "4%",  size: 3, delay: "0.7s" },
    { top: "52%", left: "96%", size: 2, delay: "2.1s" },
    { top: "70%", left: "6%",  size: 2, delay: "1.1s" },
    { top: "82%", left: "94%", size: 3, delay: "0.4s" },
    { top: "26%", left: "50%", size: 2, delay: "1.8s" },
    { top: "88%", left: "48%", size: 2, delay: "2.6s" },
  ];
  return (
    <>
      {stars.map((s, i) => (
        <Box
          key={i}
          position="absolute"
          top={s.top}
          left={s.left}
          w={`${s.size}px`}
          h={`${s.size}px`}
          borderRadius="full"
          bg="white"
          animation={`${twinkle} 3.5s ease-in-out ${s.delay} infinite`}
          boxShadow="0 0 6px rgba(255,255,255,0.85), 0 0 14px rgba(180,255,245,0.55)"
          pointerEvents="none"
          zIndex={1}
        />
      ))}
    </>
  );
};

interface ComicViewerProps {
  vinetas: Vineta[];
  onClose: () => void;
  /** Si se define, se llama al pulsar el tick de la última viñeta (en vez de cerrar). */
  onComplete?: () => void;
  /** Si se define, muestra el botón "volver" (top-left) — usado por Astrología para volver al selector. */
  onBack?: () => void;
  /** Color de acento. Por defecto el de astrología. */
  themeColor?: string;
  /** Foto de la modalidad. Si se pasa, sustituye al fondo de Astrología
   *  (estrellas) tanto en el fondo completo (muy blureado + pantalla negra)
   *  como en el box del texto (poco blureado, brillando con disciplinaBgColor).
   *  Útil para Ilustraciones de Hinduismo / Medicina China. */
  disciplinaBgImage?: string;
  /** Color hex del bg de la disciplina. Se usa para el glow del box de texto. */
  disciplinaBgColor?: string;
  /** Sombra del texto de las viñetas. Por defecto una sombra oscura (la usa
   *  TCM). Cada cómic puede pasar la suya (p.ej. Hinduismo/Astrología usan una
   *  sombra del color de su disciplina en vez de negra). */
  textShadow?: string;
  /** Color del texto de las viñetas. Por defecto = themeColor. Útil cuando el
   *  acento es un color poco legible sobre la foto (p.ej. verde de Madera). */
  textColor?: string;
  /** Contenido extra por página (p.ej. un mini-test), bajo el texto de la viñeta.
   *  Devuelve el JSX a pintar para ese índice, o null si no hay nada. Recibe
   *  `api` para poder avanzar el cómic desde dentro (botón "Continuar →"). */
  pageExtra?: (index: number, api: { goNext: () => void; isLast: boolean }) => React.ReactNode;
  /** Si devuelve true para la página actual, bloquea el avance (flecha derecha,
   *  tecla → y swipe) hasta que deje de estarlo (p.ej. hasta responder el test). */
  bloqueado?: (index: number) => boolean;
  /** Si devuelve true para una página, esa página se muestra SIN foto: solo el
   *  texto/box a todo el ancho (p.ej. el paso de test del cómic de elemento). */
  sinFoto?: (index: number) => boolean;
  /** Si true, cada frase (tras un punto) se pinta como un bloque aparte con
   *  doble separación, para un texto más aireado y limpio (cómics de TCM). */
  separarFrases?: boolean;
  /** Solo en modo disciplina: si true, la foto de FONDO (a pantalla completa,
   *  detrás del box) se ve NÍTIDA (blur muy suave) y apenas oscurecida, cubriendo
   *  todo el viewport, en vez del fondo muy blureado + pantalla negra. El box
   *  (foto izquierda + texto derecha) NO cambia. Útil cuando la foto de la
   *  disciplina es protagonista (cómic de elementos de TCM). No afecta a las
   *  Ilustraciones (Hinduismo / TCM). */
  fondoNitido?: boolean;
  /** Solo en modo disciplina y EN MÓVIL: la foto de fondo apaisada NO se estira
   *  con `cover` sobre la pantalla vertical (la ampliaba ×1,7 y salía empastada
   *  y borrosa). En su lugar se pinta como BANDA horizontal nítida, a su
   *  proporción natural y centrada en el viewport, cortada arriba y abajo por
   *  una línea fina, sobre el color sólido de la disciplina (cómics de los
   *  ciclos de TCM). En escritorio no cambia nada. */
  fondoBanda?: boolean;
  /** Viñeta por la que empezar (para abrir directamente en una concreta). */
  initialIndex?: number;
  /** Se llama con el índice de la viñeta cada vez que se muestra una (también al
   *  abrir). Útil, p.ej., para marcar como «leída» cada sefirá de Cábala según se
   *  navega de una a otra con las flechas. */
  onPageView?: (index: number) => void;
  /** Si devuelve true para una viñeta, arriba del texto sale el aviso discreto
   *  «✓ Leída». Lo que se pasa aquí tiene que ser el estado de ANTES de abrir el
   *  visor (una foto fija del momento de abrir): si se recalculara en vivo, la
   *  viñeta que se está leyendo ahora se marcaría sola y el aviso saldría
   *  siempre. */
  leida?: (index: number) => boolean;
  /** Animación de espera mientras la ilustración de la viñeta carga. Si no se
   *  pasa, se usa un spinner del color de la disciplina. Nutrición pasa aquí su
   *  manzana (AppleLoader). */
  loader?: React.ReactNode;
  /** Si true, la caja (foto + texto) NO lleva sombra/glow alrededor. Lo usan las
   *  Ilustraciones de Astrología, que se ven más limpias sin el shadow box. */
  sinSombra?: boolean;
  /** Color de la barra de scroll vertical. Por defecto el acento (themeColor);
   *  algunos cómics (TCM: elementos, ciclos) la piden blanca para que case con
   *  su letra blanca. */
  scrollbarColor?: string;
  /** Color de la X de cerrar. Por defecto va blanca sobre un chip oscuro. Si se
   *  pasa (Nutrición: nutricionTxt), la X va de ESE color sobre un chip CLARO
   *  (el color de fondo de la disciplina), igual que el botón de continuar que
   *  tiene al lado; si no, la letra oscura no se leería sobre el chip negro. */
  cerrarColor?: string;
  /** Solo se navega con las FLECHAS: sin la X de cerrar, y la flecha de la derecha de la última viñeta sigue siendo una
   *  flecha (no el tick). Va con `alAnterior`, para que la de la izquierda de la primera viñeta también lleve a algún sitio. */
  soloFlechas?: boolean;
  /** Un botón GRANDE con una flecha arriba a la derecha (donde iría la X) que salta a la SIGUIENTE PANTALLA (termina el
   *  cómic, en cualquier viñeta); las viñetas se mueven con las flechas de los lados. Va con `soloFlechas`, que quita la X. */
  siguienteArriba?: boolean;
  /** Sin flechas de navegación (queda la X): para un cómic de una sola viñeta que se abre al pulsar algo. */
  sinFlechas?: boolean;
  /** Si se define, la flecha de la izquierda de la PRIMERA viñeta lo llama (en vez de estar apagada). */
  alAnterior?: () => void;
  /** @deprecated El botón «Saltar» se eliminó de todos los cómics. Se mantiene el
   *  prop (no-op) solo para no romper los llamadores que aún lo pasan. */
  sinSaltar?: boolean;
  /** @deprecated Sin efecto: ya no hay botón «Saltar». Se conserva por compat. */
  saltarTextColor?: string;
  /** Tamaño de la letra de lectura de las viñetas. Por defecto el tamaño único de
   *  la app (`{ base: "2xl", md: "3xl" }`). Astrología lo baja un punto para su
   *  cómic de intro. */
  textSize?: TextProps["fontSize"];
  /** Si true, las flechas de navegación se pegan a los bordes IZQ/DER del box
   *  (centradas en su altura) en vez de ir fijas a los bordes del viewport. Lo
   *  usa el cómic de intro de astrología. */
  flechasEnBox?: boolean;
  /** Si true (y hay `disciplinaBgImage`), NO se muestra el cómic hasta que la
   *  foto de fondo de la disciplina esté completamente cargada: mientras tanto se
   *  ve el loader a pantalla completa. Evita ver el box con el fondo a medio
   *  cargar. Lo usan los cómics de TCM (elementos). */
  esperarFondo?: boolean;
  /** Color de la LETRA de las claves (las cajas blancas de cada viñeta). Va
   *  sobre blanco, así que tiene que ser oscuro: no vale heredar el color del
   *  texto de la viñeta, que en varios cómics es blanco. */
  clavesTinta?: string;
  /** Velo NEGRO (0–1) sobre la foto del box, por encima del velo de color. Las
   *  pinturas claras (las tintas de TCM, con su niebla casi blanca) se comen la
   *  letra blanca: este velo las apaga lo justo para que el texto se lea.
   *  Va por cómic y no de serie porque no le conviene a todos: Nutrición
   *  escribe en verde OSCURO sobre foto clara, y oscurecerle el fondo le
   *  quitaría contraste en vez de dárselo. En las páginas SIN foto (los tests,
   *  donde el texto ocupa todo el ancho del box) se aplica un punto más fuerte. */
  veloOscuro?: number;
  /** Velo NEGRO (0–1) del FONDO a pantalla completa, el de detrás del box. Si no
   *  se pasa, manda el de serie del modo. Sirve para oscurecer el fondo sin
   *  tocar el box (ese lo regula `veloOscuro`). */
  veloFondo?: number;
  /** ESCAPARATE: el cuerpo del texto sale difuminado (ilegible) y solo se leen
   *  el antetítulo y el título. Es para las páginas públicas de presentación:
   *  se ve que ahí hay una lectura entera, pero no se regala. Se desactiva la
   *  selección para que no se pueda copiar el texto de debajo del blur. */
  textoBorroso?: boolean;
  /** Color de la LUZ que rodea a la ilustración. De serie, la capa interior de
   *  ese halo es un filo BLANCO, que en la mayoría de disciplinas despega bien
   *  la foto del box. En Cábala no: todo el recorrido es marrón y ámbar, y ese
   *  filo blanco se leía como una mancha fría alrededor del dibujo. Pasando un
   *  color aquí, las tres capas del halo se pintan con él y la luz sale del
   *  tono de la disciplina. */
  luzFoto?: string;
  /** Cómic CIRCULAR (los ciclos de TCM): la rueda no tiene principio ni final.
   *  Las flechas no se apagan nunca —de la última viñeta se pasa a la primera
   *  y al revés— y no hay tick de «terminar»: se empieza por donde se quiera
   *  y se sale cuando se quiera, con la X. */
  circular?: boolean;
  /** Entrada «mágica»: la ilustración surge de una bruma y se enfoca, y el texto
   *  espera ~0,6 s y se desvela palabra a palabra DESPUÉS de ella (foto primero,
   *  luego las palabras). Cábala. */
  fotoMagica?: boolean;
}

const DEFAULT_TEXT_SHADOW =
  "0 1px 4px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.75), 0 0 5px rgba(0,0,0,0.7), 0 0 18px rgba(255,255,255,0.25)";

// Con `separarFrases`, corte entre frases: el espacio que sigue a un punto…
// …salvo cuando ese punto NO acaba la frase, sino que abrevia. Sin estas
// excepciones, «hacia el 7000 a. C., sin calles» se partía en «hacia el 7000 a.»
// y «C., sin calles», y las listas numeradas dejaban el «1.» solo en su línea.
//   · una sola letra:  a. C.  ·  d. C.  ·  p. ej.  ·  J. S. Bach
//   · una sola cifra:  1. MIRA ANTES DE JUZGAR  (numeración, no final de frase)
//   · abreviaturas frecuentes en los textos del recorrido.
// Excepción de la excepción: si esa letra sola viene detrás de «a.» o «d.», la
// abreviatura ya está completa («476 d. C. Después…») y ahí sí se corta.
const SALTO_DE_FRASE =
  /(?<=\.)(?<!(?<![ad]\.\s)\b[\p{L}\d]\.)(?<!\bej\.)(?<!\betc\.)(?<!\baprox\.)(?<!\bDr\.)(?<!\bDra\.)(?<!\bSr\.)(?<!\bSra\.)(?<!\bvs\.)\s+/u;

// ── Barra de scroll del texto, pintada a mano ────────────────────────────────
// La barra del NAVEGADOR no sirve para esto: en el móvil (Safari y Chrome de
// Android) es «overlay» —aparece solo mientras el dedo arrastra y se desvanece
// enseguida—, así que la viñeta parecía acabar donde acababa la pantalla y no
// había ninguna pista de que el texto seguía más abajo.
//
// Esta se dibuja nosotros: una barrita del color de la letra, pegada al borde
// derecho de la columna de texto, SIEMPRE visible mientras quede algo por bajar.
// Se acorta o se alarga según lo que falte por leer y se mueve con el scroll,
// igual que la de verdad; al llegar al final se apaga a medias (ya no queda
// nada que decirle al usuario). El carril va transparente, como el resto de
// barras de la app: lo que se ve es el pulgar, con la foto detrás.
function BarraScrollTexto({
  contenedorRef,
  color,
  vineta,
  onMedida,
}: {
  contenedorRef: React.RefObject<HTMLDivElement | null>;
  color: string;
  /** Índice de la viñeta: al cambiar, el texto es otro y hay que volver a medir. */
  vineta: number;
  /** Avisa al visor de si hay algo por bajar y si ya se está al final: con eso
   *  el visor desvanece (o no) el borde de abajo del texto. */
  onMedida?: (hay: boolean, alFinal: boolean) => void;
}) {
  // alto y top van en % del alto de la caja; `hay` = hay algo que bajar.
  const [barra, setBarra] = useState({ hay: false, alto: 0, top: 0, alFinal: false });
  // Vía ref para que un callback nuevo en cada render no reejecute el efecto.
  const onMedidaRef = useRef(onMedida);
  onMedidaRef.current = onMedida;

  useEffect(() => {
    const el = contenedorRef.current;
    if (!el) return;
    const medir = () => {
      const sobra = el.scrollHeight - el.clientHeight;
      // Margen de 6px: un par de píxeles de más no es «se puede bajar».
      if (sobra <= 6) {
        setBarra((b) => (b.hay ? { ...b, hay: false } : b));
        onMedidaRef.current?.(false, true);
        return;
      }
      // El pulgar mide lo que se ve respecto al total, con un mínimo del 14%
      // para que en los textos largos no quede un puntito imposible de ver.
      const alto = Math.max((el.clientHeight / el.scrollHeight) * 100, 14);
      const top = (el.scrollTop / sobra) * (100 - alto);
      const alFinal = sobra - el.scrollTop < 8;
      setBarra({ hay: true, alto, top, alFinal });
      onMedidaRef.current?.(true, alFinal);
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    // El alto del texto cambia después de pintar (fuentes, imágenes, el giro del
    // móvil): se vigila la caja y sus bloques, y se vuelve a medir al ratito.
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    Array.from(el.children).forEach((hijo) => ro.observe(hijo));
    const espera = setTimeout(medir, 400);
    return () => {
      el.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
      ro.disconnect();
      clearTimeout(espera);
    };
  }, [contenedorRef, vineta]);

  return (
    <Box
      position="absolute"
      right={{ base: "4px", md: "7px" }}
      top={{ base: "8px", md: "20px" }}
      bottom={{ base: "8px", md: "20px" }}
      w="6px"
      zIndex={4}
      pointerEvents="none"
      opacity={barra.hay ? 1 : 0}
      transition="opacity 0.25s ease"
    >
      <Box
        position="absolute"
        left={0}
        w="100%"
        top={`${barra.top}%`}
        h={`${barra.alto}%`}
        borderRadius="full"
        bg={color}
        opacity={barra.alFinal ? 0.45 : 0.95}
        boxShadow="0 0 6px rgba(0,0,0,0.5)"
        transition="opacity 0.25s ease"
      />
    </Box>
  );
}

export function ComicViewer({
  vinetas,
  onClose,
  onComplete,
  onBack,
  soloFlechas,
  siguienteArriba,
  sinFlechas,
  alAnterior,
  themeColor = astrologiaTxt,
  disciplinaBgImage,
  disciplinaBgColor,
  textShadow = DEFAULT_TEXT_SHADOW,
  textColor,
  pageExtra,
  bloqueado,
  sinFoto,
  separarFrases,
  fondoNitido,
  fondoBanda,
  initialIndex = 0,
  loader,
  onPageView,
  leida,
  sinSombra,
  scrollbarColor,
  cerrarColor,
  textSize,
  flechasEnBox,
  esperarFondo,
  clavesTinta,
  veloOscuro,
  veloFondo,
  textoBorroso,
  luzFoto,
  circular,
  fotoMagica,
}: ComicViewerProps) {
  const t = useT();
  const isDisciplinaMode = !!disciplinaBgImage;
  // Color de la scrollbar: el que pidan; si no, el color de la LETRA (que es el
  // que contrasta con el fondo del box) y, en último término, el acento. OJO:
  // caer siempre en `themeColor` dejaba la barra invisible en Nutrición, donde
  // el acento es casi blanco (#e4f8e1) sobre un box claro.
  const sbColor = scrollbarColor ?? textColor ?? themeColor;
  // Estilo único de la barra vertical: SIEMPRE visible el PULGAR (lo que sube y
  // baja), para que se vea que el texto continúa aunque no se toque nada; el
  // CARRIL va totalmente transparente (nada de franja tenue: se ve la foto/el
  // fondo del box detrás de la barra).
  //
  // En MÓVIL la barra tiene que verse igual que en escritorio. De serie, el
  // navegador del móvil usa barras «overlay»: no ocupan sitio y solo aparecen
  // mientras se arrastra el dedo, así que la viñeta parecía terminar donde
  // terminaba la pantalla y no se veía que el texto seguía. Declarar
  // `::-webkit-scrollbar` con un ancho concreto obliga al navegador a pintar
  // una barra CLÁSICA (permanente, con su hueco) también en táctil; el
  // contenedor va con `overflow-y: scroll` —no `auto`— para que el carril esté
  // siempre ahí aunque el texto sea corto.
  const scrollSx = {
    "&::-webkit-scrollbar": { width: "8px", background: "transparent" },
    "&::-webkit-scrollbar-track": { background: "transparent" },
    "&::-webkit-scrollbar-thumb": { background: `${sbColor}88`, borderRadius: "4px" },
    "&::-webkit-scrollbar-thumb:hover": { background: `${sbColor}cc` },
    scrollbarWidth: "thin" as const,
    scrollbarColor: `${sbColor}88 transparent`,
  };
  // La COLUMNA DE TEXTO además se puede seleccionar con el ratón (copiar una
  // frase de la viñeta). Hay que decirlo aquí explícitamente porque las páginas
  // de Fisiología prohíben la selección en su raíz (`noSelectSx`, para que los
  // juegos de arrastrar no se pongan azules) y el visor, al pintarse dentro de
  // la página, heredaba esa prohibición: en Fisiología no se podía seleccionar
  // el texto de las viñetas y en el resto de disciplinas sí.
  const textoSx = {
    ...scrollSx,
    // La barra del navegador se apaga en la columna de texto: ahí manda
    // <BarraScrollTexto>, que se ve igual en escritorio y en móvil (la del
    // navegador, en táctil, solo aparece mientras se arrastra). Dos barras
    // pegadas al mismo borde se pisarían.
    "&::-webkit-scrollbar": { width: 0, height: 0, background: "transparent" },
    scrollbarWidth: "none" as const,
    userSelect: "text" as const,
    WebkitUserSelect: "text",
  };
  // Fondo a pantalla completa: la foto va SIEMPRE nítida, a su calidad — nada
  // de blur (lo llevó un tiempo y emborronaba fotos buenas). Lo que la separa
  // del box del texto es solo el velo oscuro de encima, un punto más cargado
  // en el modo disciplina normal que en `fondoNitido`.
  const bgOverlay = veloFondo != null
    ? `rgba(0,0,0,${Math.min(veloFondo, 1)})`
    : isDisciplinaMode
    ? (fondoNitido ? "rgba(0,0,0,0.38)" : "rgba(0,0,0,0.45)")
    : "rgba(0,0,0,0.35)";
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(vinetas.length - 1, 0)));
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});
  const [imgLoaded, setImgLoaded] = useState<Record<number, boolean>>({}); // viñeta ya cargada
  // Viñetas que se han pasado a su ilustración de reserva (`srcFallback`)
  // porque la suya todavía no está subida.
  const [imgReserva, setImgReserva] = useState<Record<number, boolean>>({});
  // La foto que toca pintar en la viñeta `i`: la suya o, si ya falló y tiene
  // reserva, la de reserva.
  const fotoDe = (i: number) => {
    const v = vinetas[i];
    if (!v) return undefined;
    return imgReserva[i] && v.srcFallback ? v.srcFallback : v.src;
  };
  // Una foto que no carga: si la viñeta tiene reserva y aún no la ha usado, se
  // reintenta con ella; si no, se da por fallida (cartel «próximamente»).
  const fotoFallo = (i: number) => {
    if (vinetas[i]?.srcFallback && !imgReserva[i]) {
      setImgReserva((s) => ({ ...s, [i]: true }));
      return;
    }
    setImgFailed((s) => (s[i] ? s : { ...s, [i]: true }));
  };
  // ¿La columna de texto tiene más por bajar, y estamos ya al final? Lo mide la
  // barrita (BarraScrollTexto) y con ello el texto se DESVANECE en su borde de
  // abajo mientras quede algo por leer: la señal de «hay más» tiene que verse
  // siempre, también cuando el corte cae justo entre dos párrafos y nada parece
  // cortado. Al llegar al final, el texto vuelve a verse nítido hasta la última
  // línea.
  const [textoScroll, setTextoScroll] = useState({ hay: false, alFinal: true });

  // Espera de la foto de FONDO de la disciplina (solo con `esperarFondo`): hasta
  // que cargue del todo se muestra el loader a pantalla completa y no el box.
  // TCM y Cábala SIEMPRE esperan su foto (las de /img/fondos/tcm|cabala y las
  // pinturas de /recorrido/tcm/fondos): sin ella el visor se abría sobre el
  // granate liso del color de la disciplina mientras la foto aún bajaba, y eso
  // no debe verse nunca. Si el cómic lo pide expresamente (`esperarFondo`),
  // manda su valor.
  const fondoObligatorio = !!disciplinaBgImage &&
    /\/img\/fondos\/(tcm|cabala)|\/recorrido\/tcm\/fondos\//.test(disciplinaBgImage);
  const esperaFondo = !!((esperarFondo ?? fondoObligatorio) && disciplinaBgImage);
  const [bgReady, setBgReady] = useState(false);
  const fondoListo = !esperaFondo || bgReady;
  useEffect(() => {
    if (!esperaFondo || !disciplinaBgImage) return;
    let cancel = false;
    const img = new window.Image();
    const listo = () => { if (!cancel) setBgReady(true); };
    img.onload = listo;
    img.onerror = listo;
    img.src = encodeURI(disciplinaBgImage);
    if (img.complete) listo();
    return () => { cancel = true; };
  }, [esperaFondo, disciplinaBgImage]);
  const contentRef = useRef<HTMLDivElement>(null);
  const textScrollRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // ¿Pantalla de móvil? (< md, el mismo corte en el que cambia la maquetación
  // foto-arriba/texto-debajo). En móvil el visor NO encierra el scroll dentro
  // de la caja: la caja crece a lo alto que pida el texto y se scrollea la
  // PANTALLA, como en cualquier página — mucho más natural con el dedo. En
  // escritorio se mantiene la caja de altura fija con el scroll dentro.
  const [esMovil, setEsMovil] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 47.99em)");
    const on = () => setEsMovil(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const total = vinetas.length;
  const current = vinetas[index];
  const isFirst = index === 0;
  const isLast = index === total - 1;
  // En modo circular no hay «primera» ni «última»: la flecha de atrás nunca se
  // apaga y la de adelante nunca se convierte en el tick de terminar.
  const noPrev = isFirst && !circular && !alAnterior;
  const esUltima = isLast && !circular;
  // Página bloqueada: no se puede avanzar hasta cumplir su requisito (p.ej.
  // responder el mini-test embebido). Sí se puede retroceder.
  const blocked = bloqueado ? bloqueado(index) : false;
  // Página sin foto: solo el texto/box a todo el ancho (p.ej. el paso de test).
  const hideFoto = sinFoto ? sinFoto(index) : false;
  // Viñeta con ilustración vertical (9:16): se ve ENTERA (contain), alta y
  // estrecha, en vez del cuadrado de desktop / hero recortado de móvil.
  const fotoVertical = !!current?.fotoVertical;
  // El panel entero (foto + texto) espera a que la ilustración de la izquierda
  // esté cargada: mientras tanto se ve solo un spinner del color de la
  // disciplina. Si no hay foto (hideFoto) o la foto falló, no hay nada que
  // esperar y se muestra el contenido directamente.
  const imgReady = hideFoto || imgFailed[index] || imgLoaded[index];
  // Color y sombra del título / antetítulo de la viñeta. Por defecto blanco con
  // sombra oscura (para las fotos oscuras del resto de disciplinas). Si el cómic
  // define un `textColor` NO blanco (p.ej. Nutrición: verde oscuro sobre foto
  // clara), el título usa ese color y su misma sombra (`textShadow`), que en
  // Nutrición es "none". Los cómics con título blanco no cambian.
  const tituloColor = current?.colorTitulo ?? textColor ?? FONDO_PAGINA_BEIGE;
  const tituloBlanco =
    !!current?.colorTitulo || !textColor || ["#ffffff", "white", FONDO_PAGINA_BEIGE.toLowerCase()].includes(textColor.toLowerCase());
  const tituloShadow = tituloBlanco ? "0 2px 8px rgba(0,0,0,0.9)" : textShadow;

  // ── Nada de barra de scroll fuera de la caja (SOLO escritorio) ────────────
  // En escritorio el visor ocupa la pantalla JUSTA (el ModalBody de abajo va a
  // 100dvh con overflow hidden) y el texto scrollea DENTRO de la caja, pegado
  // a su borde: cualquier barra vertical a pantalla completa es un error, y el
  // hook la apaga aquí, en UN sitio, para los ~19 popups que montan este visor
  // (sin tocar los que sí necesitan scroll: los MENÚS de las galerías de
  // Ilustraciones, que vuelven a scrollear al salir del visor). El hook sube
  // hasta <html> apagando el overflow de todo el camino —incluida la página de
  // detrás, que era de donde salía la barra gorda del sistema—; el porqué de
  // cada caso está contado en sinBarraDeScroll.ts.
  //
  // En MÓVIL es al revés: la caja crece y lo que scrollea ES la pantalla (el
  // contenedor del modal, que va con scrollBehavior="outside"), así que el
  // overflow de arriba tiene que seguir vivo.
  useSinBarraDeScroll(bodyRef, !esMovil);

  // Al cambiar de viñeta, la nueva SIEMPRE empieza desde arriba, aunque en la
  // anterior se hubiera bajado hasta el final. Reseteamos el scroll interno
  // (texto en desktop, panel en móvil) y TAMBIÉN el de cualquier contenedor
  // scrollable por encima (los Modal con scrollBehavior="outside" scrollean en
  // su propio contenedor, no en los boxes internos) y el de la ventana. Va en
  // useLayoutEffect para que ocurra ANTES de pintar (sin salto visible).
  useLayoutEffect(() => {
    const resetArriba = (start: HTMLElement | null) => {
      let el: HTMLElement | null = start;
      while (el) {
        if (el.scrollTop) el.scrollTop = 0;
        el = el.parentElement;
      }
    };
    if (contentRef.current) contentRef.current.scrollTop = 0;
    if (textScrollRef.current) textScrollRef.current.scrollTop = 0;
    resetArriba(contentRef.current);
    resetArriba(textScrollRef.current);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, [index]);

  // Avisa de qué viñeta se está viendo (al abrir y en cada cambio). Vía ref para
  // no reejecutar el efecto si el callback cambia de identidad entre renders.
  const onPageViewRef = useRef(onPageView);
  onPageViewRef.current = onPageView;
  useEffect(() => { onPageViewRef.current?.(index); }, [index]);

  // Prefetch de las viñetas vecinas: al abrir y cada vez que se pasa de página,
  // calentamos en caché la viñeta actual y las siguientes (y la anterior), y las
  // marcamos como cargadas en cuanto terminan. Así, al avanzar, la foto ya está
  // lista y NO vuelve a aparecer el spinner (salvo la primera, si aún descarga).
  useEffect(() => {
    const vecinas = [index, index + 1, index + 2, index - 1].filter(
      (i) => i >= 0 && i < total,
    );
    const imgs: HTMLImageElement[] = [];
    vecinas.forEach((i) => {
      if (sinFoto?.(i)) return;
      const src = fotoDe(i);
      if (!src) return;
      const img = new window.Image();
      img.onload = () => setImgLoaded((s) => (s[i] ? s : { ...s, [i]: true }));
      img.onerror = () => fotoFallo(i);
      img.src = encodeURI(src);
      imgs.push(img);
    });
    return () => {
      imgs.forEach((img) => { img.onload = null; img.onerror = null; });
    };
    // `imgReserva` entra en las dependencias para que, cuando una viñeta se pase
    // a su ilustración de reserva, la precarga vuelva a lanzarse con esa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total, imgReserva]);

  const indexRef = useRef(index);
  indexRef.current = index;

  const handleComplete = () => {
    if (onComplete) onComplete();
    else onClose();
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setIndex((i) => {
          if (bloqueado && bloqueado(i)) return i; // página bloqueada: no avanzar
          if (i >= total - 1) {
            if (circular) return 0; // la rueda sigue girando
            handleComplete();
            return i;
          }
          return i + 1;
        });
      } else if (e.key === "ArrowLeft") {
        if (indexRef.current === 0 && alAnterior && !circular) { alAnterior(); return; }
        setIndex((i) => (circular ? (i - 1 + total) % total : Math.max(i - 1, 0)));
      } else if (e.key === "Escape" && onBack) {
        onBack();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, onBack, bloqueado, circular, alAnterior]);

  const goPrev = () => {
    if (index === 0 && alAnterior && !circular) { alAnterior(); return; }
    setIndex((i) => (circular ? (i - 1 + total) % total : Math.max(i - 1, 0)));
  };
  const goNext = () => setIndex((i) => (circular ? (i + 1) % total : Math.min(i + 1, total - 1)));

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx > 0) goPrev();
      else if (blocked) return; // página bloqueada: no avanzar con swipe
      else if (esUltima) handleComplete();
      else goNext();
    }
  };

  const glowTextSoft = `0 0 10px rgba(255,255,255,0.4), 0 0 22px rgba(255,255,255,0.2)`;

  // Flechas de navegación. Por defecto fijas a los bordes del viewport; con
  // `flechasEnBox` (astrología) se pegan a los bordes del box, centradas en su
  // altura (position absolute dentro del box, zIndex sobre el contenido).
  const arrowPos = flechasEnBox
    ? ({ position: "absolute", zIndex: 4 } as const)
    : ({ position: "fixed", zIndex: 10 } as const);
  // Nada de parches azules al pulsar (móvil). Son DOS cosas distintas y las dos
  // salían en las flechas: el rectángulo translúcido que el navegador pinta
  // sobre lo que tocas, y —cuando se dan varios toques seguidos, que es
  // exactamente lo que se hace pasando viñetas— la selección de texto, que pinta
  // del mismo azul el botón y lo que tenga debajo. Se apagan las dos, más el aro
  // de foco que algunos navegadores dejan puesto después del toque.
  // Y `_active` va explícito: si no, el botón `ghost` de Chakra mete su gris
  // claro al pulsar, que sobre el cómic se ve como otro parche.
  const sinParcheAlPulsar = {
    backdropFilter: "blur(4px)",
    WebkitTapHighlightColor: "transparent",
    userSelect: "none" as const,
    WebkitUserSelect: "none",
    WebkitTouchCallout: "none",
    outline: "none",
    "&:focus, &:focus-visible, &:active": { outline: "none" },
  };
  const prevArrow = (
    <IconButton
      aria-label={t("comun.anterior")}
      onClick={goPrev}
      isDisabled={noPrev}
      {...arrowPos}
      left={flechasEnBox ? { base: 1, md: 1 } : { base: 1, md: 6 }}
      top="50%"
      transform="translateY(-50%)"
      variant="ghost"
      color={themeColor}
      opacity={noPrev ? 0.3 : 1}
      bg="rgba(0,0,0,0.5)"
      border={`1px solid ${themeColor}aa`}
      borderRadius="full"
      w={{ base: "40px", md: "60px" }}
      h={{ base: "40px", md: "60px" }}
      minW={{ base: "40px", md: "60px" }}
      boxShadow={noPrev ? "none" : "0 2px 14px rgba(0,0,0,0.45)"}
      sx={sinParcheAlPulsar}
      _hover={noPrev ? {} : { bg: "rgba(0,0,0,0.72)", borderColor: themeColor }}
      _active={noPrev ? {} : { bg: "rgba(0,0,0,0.72)", borderColor: themeColor }}
      _focus={{ boxShadow: noPrev ? "none" : "0 2px 14px rgba(0,0,0,0.45)" }}
      _focusVisible={{ boxShadow: noPrev ? "none" : "0 2px 14px rgba(0,0,0,0.45)" }}
      icon={
        <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w={{ base: "24px", md: "32px" }} h={{ base: "24px", md: "32px" }} fill={FONDO_PAGINA_BEIGE}
          style={{ filter: `drop-shadow(0 0 6px ${themeColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.85))` }}>
          <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
        </Box>
      }
    />
  );
  const nextArrow = (
    <IconButton
      aria-label={esUltima ? "Terminar" : "Siguiente"}
      onClick={blocked ? undefined : (esUltima ? handleComplete : goNext)}
      isDisabled={blocked}
      {...arrowPos}
      right={flechasEnBox ? { base: 1, md: 1 } : { base: 1, md: 6 }}
      top="50%"
      transform="translateY(-50%)"
      variant="ghost"
      color={themeColor}
      opacity={blocked ? 0.3 : 1}
      bg="rgba(0,0,0,0.5)"
      border={`1px solid ${themeColor}aa`}
      borderRadius="full"
      w={{ base: "40px", md: "60px" }}
      h={{ base: "40px", md: "60px" }}
      minW={{ base: "40px", md: "60px" }}
      boxShadow={blocked ? "none" : "0 2px 14px rgba(0,0,0,0.45)"}
      sx={sinParcheAlPulsar}
      _hover={blocked ? {} : { bg: "rgba(0,0,0,0.72)", borderColor: themeColor }}
      _active={blocked ? {} : { bg: "rgba(0,0,0,0.72)", borderColor: themeColor }}
      _focus={{ boxShadow: blocked ? "none" : "0 2px 14px rgba(0,0,0,0.45)" }}
      _focusVisible={{ boxShadow: blocked ? "none" : "0 2px 14px rgba(0,0,0,0.45)" }}
      icon={
        esUltima && !soloFlechas ? (
          <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w={{ base: "24px", md: "32px" }} h={{ base: "24px", md: "32px" }} fill={FONDO_PAGINA_BEIGE}
            style={{ filter: `drop-shadow(0 0 6px ${themeColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.85))` }}>
            <path d="M382-200 154-428l57-57 171 171 367-367 57 57-424 424Z" />
          </Box>
        ) : (
          <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w={{ base: "24px", md: "32px" }} h={{ base: "24px", md: "32px" }} fill={FONDO_PAGINA_BEIGE}
            style={{ filter: `drop-shadow(0 0 6px ${themeColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.85))` }}>
            <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
          </Box>
        )
      }
    />
  );

  return (
    <>
      {/* Fondo a pantalla completa. La foto cubre TODO el viewport sin dejar
          huecos en negro: position:fixed + inset:0 + objectFit:cover. SIEMPRE
          nítida, a plena calidad — lo único que la atenúa es el velo oscuro
          translúcido de encima (la tinta va en el velo, no en la foto).
          Con `fondoBanda`, en móvil el cover se sustituye por la banda
          horizontal nítida (ver la prop). */}
      <Box
        position="fixed"
        inset="0"
        pointerEvents="none"
        zIndex={0}
        overflow="hidden"
        bg={isDisciplinaMode ? disciplinaBgColor : undefined}
      >
        <Box
          as="img"
          src={isDisciplinaMode ? disciplinaBgImage : "/img/fondos/astrologia-marmol.webp"}
          alt=""
          loading="eager"
          display={fondoBanda ? { base: "none", md: "block" } : "block"}
          position="absolute"
          inset="0"
          w="100%"
          h="100%"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
        {fondoBanda && (
          <Box
            display={{ base: "block", md: "none" }}
            position="absolute"
            left={0}
            right={0}
            top="50%"
            transform="translateY(-50%)"
          >
            <Box
              as="img"
              src={isDisciplinaMode ? disciplinaBgImage : "/img/fondos/astrologia-marmol.webp"}
              alt=""
              loading="eager"
              display="block"
              w="100%"
              h="auto"
            />
            {/* El corte: una línea fina arriba y abajo de la banda */}
            <Box position="absolute" top="-1px" left={0} right={0} h="1px"
                 bgGradient="linear(to-r, transparent, #ffffffb3, transparent)" />
            <Box position="absolute" bottom="-1px" left={0} right={0} h="1px"
                 bgGradient="linear(to-r, transparent, #ffffffb3, transparent)" />
          </Box>
        )}
        <Box position="absolute" inset="0" bg={bgOverlay} />
      </Box>

      {/* X cerrar — chip oscuro con la X blanca para que resalte sobre cualquier
          fondo. Con `cerrarColor` (Nutrición) se invierte: X del color pedido
          sobre un chip CLARO del color de la disciplina, a juego con el botón de
          continuar que lleva al lado.
          zIndex 12: por encima del loader de espera de fondo (11) para poder
          cerrar aunque la foto aún no haya cargado. */}
      {!soloFlechas && (fondoDeDisciplina(disciplinaBgColor) && txtDeDisciplina(disciplinaBgColor) ? (
        // Fisiología y Nutrición: la X de la casa (acuarela de la disciplina,
        // borde y X en su Txt).
        <BotonCerrarDisciplina onClose={onClose} bg={disciplinaBgColor!} txt={cerrarColor ?? txtDeDisciplina(disciplinaBgColor)!} zIndex={12} />
      ) : (
      <IconButton
        aria-label={t("comun.cerrar")}
        onClick={onClose}
        position="fixed"
        top={{ base: 3, md: 5 }}
        right={{ base: 3, md: 5 }}
        zIndex={12}
        variant="ghost"
        borderRadius="full"
        w={{ base: "42px", md: "48px" }}
        h={{ base: "42px", md: "48px" }}
        minW={{ base: "42px", md: "48px" }}
        bg={cerrarColor ? `${disciplinaBgColor ?? "#ffffff"}d9` : "rgba(0,0,0,0.5)"}
        border={cerrarColor ? `2px solid ${cerrarColor}` : `1px solid ${themeColor}aa`}
        boxShadow="0 2px 12px rgba(0,0,0,0.45)"
        sx={sinParcheAlPulsar}
        _hover={cerrarColor
          ? { bg: disciplinaBgColor ?? "#ffffff", transform: "translateY(-1px)" }
          : { bg: "rgba(0,0,0,0.7)", borderColor: themeColor }}
        _focus={{ boxShadow: "0 2px 12px rgba(0,0,0,0.45)" }}
        _focusVisible={{ boxShadow: "0 2px 12px rgba(0,0,0,0.45)" }}
        icon={
          <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="26px" h="26px"
            fill={cerrarColor ?? FONDO_PAGINA_BEIGE}
            style={{
              filter: cerrarColor
                ? undefined
                : `drop-shadow(0 0 5px ${themeColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.8))`,
            }}>
            <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
          </Box>
        }
      />
      ))}

      {siguienteArriba && (
        <IconButton
          aria-label="Siguiente pantalla"
          onClick={blocked ? undefined : handleComplete}
          isDisabled={blocked}
          position="fixed"
          top={{ base: 3, md: 5 }}
          right={{ base: 3, md: 5 }}
          zIndex={12}
          variant="ghost"
          borderRadius="full"
          w={{ base: "56px", md: "68px" }}
          h={{ base: "56px", md: "68px" }}
          minW={{ base: "56px", md: "68px" }}
          bg="rgba(0,0,0,0.5)"
          border={`1px solid ${themeColor}aa`}
          boxShadow="0 2px 12px rgba(0,0,0,0.45)"
          opacity={blocked ? 0.3 : 1}
          sx={sinParcheAlPulsar}
          _hover={blocked ? {} : { bg: "rgba(0,0,0,0.7)", borderColor: themeColor }}
          _focus={{ boxShadow: "0 2px 12px rgba(0,0,0,0.45)" }}
          _focusVisible={{ boxShadow: "0 2px 12px rgba(0,0,0,0.45)" }}
          icon={
            <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w={{ base: "34px", md: "42px" }} h={{ base: "34px", md: "42px" }}
              fill={FONDO_PAGINA_BEIGE}
              style={{ filter: `drop-shadow(0 0 5px ${themeColor}) drop-shadow(0 1px 2px rgba(0,0,0,0.8))` }}>
              <path d="M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z" />
            </Box>
          }
        />
      )}

      {/* Espera de la foto de fondo (`esperarFondo`): loader a pantalla completa
          sobre un fondo del color de la disciplina, hasta que la foto cargue del
          todo. Tapa el box a medio cargar; la X (zIndex 12) queda por encima. */}
      {!fondoListo && (
        <Flex
          position="fixed"
          inset="0"
          zIndex={11}
          align="center"
          justify="center"
          bg={disciplinaBgColor ?? "rgba(0,0,0,0.92)"}
        >
          {loader ?? comicLoaderPorColor(themeColor)}
        </Flex>
      )}

      {/* Botón "volver" (solo si onBack está definido) */}
      {onBack && (
        <IconButton
          aria-label={t("metodo.volverMenu")}
          onClick={onBack}
          position="fixed"
          top={{ base: 3, md: 5 }}
          left={{ base: 3, md: 5 }}
          zIndex={10}
          variant="ghost"
          color={themeColor}
          _hover={{ bg: `${themeColor}22` }}
          _focus={{ boxShadow: "none" }}
          _focusVisible={{ boxShadow: "none" }}
          icon={
            <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" w="22px" h="22px" fill={themeColor}>
              <path d="M480-160 160-480l320-320 56 57-223 223h487v80H313l224 224-57 56Z" />
            </Box>
          }
        />
      )}

      {/* Flechas de navegación fijas a los bordes del viewport (modo por defecto).
          Con `flechasEnBox` se pintan dentro del box (más abajo) y aquí no. */}
      {!flechasEnBox && !sinFlechas && prevArrow}
      {!flechasEnBox && !sinFlechas && nextArrow}

      {/* Contenido: ocupa la pantalla justa y NUNCA la desborda, así que el
          cómic no saca barra de scroll de página (no aportaba nada: el texto ya
          scrollea dentro de la caja). El py deja un margen visible arriba y
          abajo para que la caja no se pegue a los bordes. */}
      <ModalBody
        ref={bodyRef}
        position="relative"
        zIndex={2}
        display="flex"
        flexDirection="column"
        alignItems="center"
        // MÓVIL: la caja SIEMPRE arranca arriba, con el mismo margen (el py de
        // abajo), pase lo que pase con el alto de la viñeta — centrada en
        // vertical, cada viñeta corta la dejaba bailando a una altura distinta.
        // Escritorio: centrada, como siempre.
        justifyContent={{ base: "flex-start", md: "center" }}
        // ESCRITORIO: exactamente la pantalla, ni un píxel más — la caja se
        // ajusta a lo que quede libre y hace su propio scroll por dentro, así
        // que la página NO necesita barra. `maxH` además de `h`: el
        // ModalContent de algunos popups va con `minH="100dvh"` y sin tope el
        // body podía estirarse y sacarle barra al contenedor del modal.
        // MÓVIL: al revés — el body crece a lo alto del contenido (la caja ya
        // no se encierra) y se scrollea la PANTALLA con el dedo.
        h={{ base: "auto", md: "100dvh" }}
        minH={{ base: "100dvh", md: "100dvh" }}
        maxH={{ base: "none", md: "100dvh" }}
        overflow={{ base: "visible", md: "hidden" }}
        // Móvil: px = 5 para que el box quede EXACTAMENTE del ancho del header de
        // la disciplina (la página usa px base 5). Los márgenes de ARRIBA y de
        // ABAJO (el hueco entre los bordes de la pantalla y la caja) van
        // holgados a propósito, 64px, y son FIJOS: María los quiere generosos y
        // siempre iguales, mida lo que mida la viñeta.
        px={{ base: 5, md: 24 }}
        pt={{ base: 16, md: 14 }}
        pb={{ base: 16, md: 14 }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        sx={{
          touchAction: "pan-y",
        }}
      >
        {/* Caja única: contiene foto + texto sobre el fondo de la disciplina.
            El scroll vertical ocurre DENTRO de la caja (el área de contenido),
            no a nivel de página. */}
        <Box
          key={`box-${index}`}
          w="100%"
          // Móvil: el box se estrecha para dejar un hueco a cada lado donde
          // caben las flechas fijas al viewport, en vez de que estas se le
          // monten encima. Así la caja es más pequeña y se lee mejor.
          maxW={{ base: "calc(100vw - 104px)", md: "940px" }}
          // Escritorio: los 540px de siempre… salvo que la ventana sea baja:
          // entonces la caja se encoge a lo que hay (descontando el py del
          // ModalBody) en vez de desbordar y sacarle una barra a la página.
          // Móvil: SIN tope — la caja mide lo que pida la viñeta entera y el
          // scroll es el de la pantalla.
          h={{ base: "auto", md: "min(540px, calc(100dvh - 112px))" }}
          maxH={{ base: "none", md: "calc(100dvh - 112px)" }}
          display="flex"
          flexDirection="column"
          position="relative"
          borderRadius="xl"
          overflow="hidden"
          animation={`${fadeIn} 0.55s ease both`}
          boxShadow={
            sinSombra
              ? "none"
              : fondoNitido
              // Cómic de elementos TCM: SIN glow de color, solo una sombra suave
              // de profundidad para separar el box del fondo blureado.
              ? "0 24px 70px rgba(0,0,0,0.5), inset 0 0 20px rgba(0,0,0,0.22)"
              : isDisciplinaMode && disciplinaBgColor
              ? `0 0 22px ${disciplinaBgColor}88, 0 0 50px ${disciplinaBgColor}55, 0 0 18px ${themeColor}44, 0 0 40px ${themeColor}22, inset 0 0 20px rgba(0,0,0,0.35)`
              : `0 0 16px rgba(255,255,255,0.16), 0 0 34px rgba(255,255,255,0.08), 0 0 60px rgba(180,255,245,0.09), 0 0 20px ${themeColor}1a, 0 0 48px ${themeColor}10, inset 0 0 20px rgba(0,0,0,0.35)`
          }
        >
          {/* Fondo de la caja (foto de disciplina + overlay).
              MÓVIL: sin foto propia. La caja es alta y estrecha (crece con el
              texto) y el `cover` ampliaba la foto apaisada hasta dejar solo un
              trocito irreconocible y pixelado. En su lugar, el fondo de la caja
              va TRANSPARENTE y se ve la MISMA foto de pantalla completa que hay
              detrás (fixed): en horizontal, con sus proporciones y a su calidad,
              quieta mientras la caja scrollea por encima. Los velos de color de
              abajo se quedan, que son los que dan contraste al texto.
              ESCRITORIO: como siempre (la caja es apaisada y el cover va bien). */}
          <Box
            position="absolute"
            inset="0"
            pointerEvents="none"
            zIndex={0}
            sx={{
              background: {
                base: "radial-gradient(ellipse at 30% 20%, #2a1b5c 0%, #14143a 45%, #050816 100%)",
                md: "radial-gradient(ellipse at 30% 20%, #2a1b5c 0%, #14143a 45%, #050816 100%)",
              },
            }}
          >
            <Box
              as="img"
              src={isDisciplinaMode ? disciplinaBgImage : "/img/fondos/astrologia-marmol.webp"}
              alt=""
              loading="eager"
              display="block"
              position="absolute"
              inset="0"
              w="100%"
              h="100%"
              style={{
                objectFit: "cover",
                objectPosition: "center",
                opacity: isDisciplinaMode ? 1 : 0.75,
                // NADA de blur en la foto del box (llevó 3px en fondoNitido y
                // se cargaba la calidad): la legibilidad la ponen los velos
                // oscuros de encima, la foto se queda nítida.
                filter: isDisciplinaMode ? "saturate(1.05)" : undefined,
              }}
            />
            <Box
              position="absolute"
              inset="0"
              // Velo de color sobre la foto del box. En TCM (fondoNitido) va más
              // suave (~19%) para que la pintura de tinta respire y se vea nítida.
              // MÓVIL con tinta OSCURA (Nutrición): la foto de detrás llega con
              // su velo negro de pantalla, así que el velo de color sube a ~55%
              // para que el box siga siendo un panel claro donde esa letra lea.
              bg={{
                base: isDisciplinaMode && disciplinaBgColor
                  ? `${disciplinaBgColor}${fondoNitido ? "12" : tituloBlanco ? "55" : "8c"}`
                  : "rgba(8,13,30,0.55)",
                md: isDisciplinaMode && disciplinaBgColor
                  ? `${disciplinaBgColor}${fondoNitido ? "12" : "55"}`
                  : "rgba(8,13,30,0.55)",
              }}
            />
            {/* Velo oscuro en TODAS las viñetas del cómic de TCM (fondoNitido),
                para que el texto y las opciones se lean bien sobre la pintura.
                Opacidad ~20% menor que la del test para que no quede tan oscuro.
                OJO: en hex-alpha, NO en rgba(): `bgGradient` parte el valor por
                las comas, así que un rgba() dentro se rompe y no pintaba nada
                (este velo llevaba tiempo sin salir). */}
            {fondoNitido && (
              <Box position="absolute" inset="0"
                   bgGradient="linear(to-b, #0000002e, #0000001a)" />
            )}

            {/* Velo negro que pide el cómic (`veloOscuro`), sobre el velo de
                color. Las páginas de test (sin foto) llevaban un extra de +0.12
                y la pintura quedaba demasiado oscura: ahora el velo es el MISMO
                en todas las viñetas. */}
            {!!veloOscuro && (
              <Box
                position="absolute"
                inset="0"
                bg={`rgba(0,0,0,${Math.min(veloOscuro, 1)})`}
              />
            )}
          </Box>

          {!isDisciplinaMode && <Stars />}

          {/* Línea de luz superior (se oculta con `sinSombra`, p.ej. las
              Ilustraciones de Astrología, que van sin luz de box). */}
          {!sinSombra && (
          <Box
            position="absolute"
            top="-1px"
            left="15%"
            right="15%"
            h="1px"
            bgGradient={`linear(to-r, transparent, ${themeColor}aa, transparent)`}
            zIndex={3}
          />
          )}

          {/* Flechas pegadas a los bordes del box (centradas en su altura). Solo
              con `flechasEnBox`; en el modo normal van fijas al viewport. */}
          {flechasEnBox && !sinFlechas && prevArrow}
          {flechasEnBox && !sinFlechas && nextArrow}

          {/* Área de contenido: foto + texto.
              Escritorio: foto FIJA a la izquierda (centrada) y texto a la
              derecha con su PROPIO scroll vertical — la foto no se mueve y el
              texto arranca siempre en el mismo sitio (arriba, con margen).
              Móvil: foto arriba, texto abajo (columna) con scroll conjunto y
              una rayita corta y elegante entre medias. */}
          <Flex
            ref={contentRef}
            direction={{ base: "column", md: "row" }}
            align={{ base: "center", md: "stretch" }}
            justify="center"
            gap={{ base: 5, md: 10 }}
            position="relative"
            zIndex={2}
            flex="1"
            minH={0}
            // Aquí NO se scrollea en ninguna anchura: el scroll vive en la
            // columna de texto (abajo), tanto en móvil como en escritorio.
            // Antes, en móvil, scrolleaba esta fila entera (foto + texto) y su
            // barra le robaba 8 px por la derecha a la foto, que por eso no
            // llegaba al borde de la caja.
            overflowY="hidden"
            overflowX="hidden"
            // En móvil SIN padding para que la foto sea hero (full-bleed) arriba;
            // el texto añade su propio padding. En desktop, padding normal.
            // OJO con `pr`: en escritorio va a 0 para que la barra de scroll del
            // texto quede pegada al borde derecho del box y no flotando a 56px
            // de él. El aire que se pierde aquí lo recupera la columna de texto
            // con su propio `pr` (así se mueve la barra, no el texto).
            pl={{ base: 0, md: 10 }}
            pr={0}
            py={{ base: 0, md: 10 }}
            sx={scrollSx}
          >
            {/* Mientras la ilustración de la izquierda no ha cargado, el panel
                entero muestra solo un spinner del color de la disciplina. La
                <Image> preloader (oculta) dispara onLoad/onError sin que se vea
                nada a medio pintar. */}
            {!imgReady && (
              <Flex
                flex="1"
                w="100%"
                minH={{ base: "40vh", md: "auto" }}
                align="center"
                justify="center"
              >
                {loader ?? comicLoaderPorColor(themeColor)}
                <Image
                  src={encodeURI(fotoDe(index) ?? current.src)}
                  alt=""
                  position="absolute"
                  w="1px"
                  h="1px"
                  opacity={0}
                  pointerEvents="none"
                  onLoad={() => setImgLoaded((s) => ({ ...s, [index]: true }))}
                  onError={() => fotoFallo(index)}
                />
              </Flex>
            )}

            {imgReady && !hideFoto && (
            <Box
              // Desktop (md): foto cuadrada a la izquierda, vista lado a lado.
              // Móvil / tablet (base): hero a TODO el ancho que marca el ancho
              //   del box y cubre la parte de arriba (nada de cuadrado centrado
              //   con márgenes: quedaba amorfo).
              // Vertical (9:16): columna estrecha en desktop; en móvil la foto
              // entera centrada (alto limitado por el viewport, no recortada).
              w={{ base: "100%", md: fotoVertical ? "250px" : "440px" }}
              maxW={{ base: "100%", md: fotoVertical ? "250px" : "440px" }}
              // En móvil la foto es 1:1 (cuadrada, como la ilustración
              // original), no el hero ancho de 36vh que la recortaba.
              h={{
                base: fotoVertical ? "52vh" : "auto",
                md: "auto",
              }}
              aspectRatio={{
                base: fotoVertical ? "auto" : 1,
                md: fotoVertical ? 9 / 16 : 1,
              }}
              flexShrink={0}
              alignSelf={{ base: fotoVertical ? "center" : "stretch", md: "center" }}
              mt={{ base: fotoVertical ? 5 : 0, md: 0 }}
              position="relative"
              // Luz alrededor de la ilustración: tres capas, de dentro a fuera.
              // Un filo blanco corto que despega la foto del box, un halo medio
              // del color del cómic y un resplandor amplio muy tenue.
              //
              // Solo de `md` hacia arriba, que es cuando la foto va al lado del
              // texto. Mientras la maquetación es la de móvil (foto arriba,
              // texto debajo) el halo se recorta contra los bordes de la caja y
              // parece una mancha de luz; además los filtros son costosos de
              // pintar justo donde menos potencia hay. Ojo: el corte tiene que
              // ser en `md` y no en `sm`, para que coincida con el cambio de
              // maquetación.
              //
              // Con `luzFoto`, las tres capas van del mismo color y desaparece
              // el filo blanco (ver la prop). La interior se pinta más opaca que
              // las de fuera para que siga habiendo un borde marcado y la foto
              // no se funda con el box.
              filter={{
                base: "none",
                md: luzFoto
                  ? `drop-shadow(0 0 10px ${luzFoto}b3) drop-shadow(0 0 26px ${luzFoto}66) drop-shadow(0 0 56px ${luzFoto}33)`
                  : `drop-shadow(0 0 10px rgba(255,255,255,0.26)) drop-shadow(0 0 26px ${themeColor}55) drop-shadow(0 0 56px ${themeColor}2b)`,
              }}
            >
              {!imgFailed[index] ? (
                <>
                  <Image
                    src={encodeURI(fotoDe(index) ?? current.src)}
                    alt={`Viñeta ${index + 1}`}
                    w="100%"
                    h="100%"
                    // La ilustración es cuadrada y el hueco también, así que
                    // `contain` la enseña entera sin recortar nada, igual que en
                    // escritorio. Vertical (9:16): contain SIEMPRE.
                    objectFit="contain"
                    // Móvil: sin esquinas propias. La foto va pegada a los
                    // bordes de la caja y es la caja (overflow hidden + su
                    // radio) la que la redondea arriba: con un radio propio
                    // asomaban cuatro esquinitas del fondo oscuro y la foto
                    // parecía flotar en vez de cubrir la parte de arriba.
                    borderRadius={{ base: "none", md: "lg" }}
                    opacity={imgLoaded[index] ? 1 : 0}
                    transition="opacity 0.4s ease"
                    sx={imgLoaded[index] && fotoMagica ? {
                      animation: `${fotoBrota} 1.4s cubic-bezier(0.25,0.8,0.25,1) both`,
                      "@media (prefers-reduced-motion: reduce)": { animation: "none" },
                    } : undefined}
                    onLoad={() => setImgLoaded((s) => ({ ...s, [index]: true }))}
                    onError={() => fotoFallo(index)}
                  />
                  {/* Mientras la viñeta carga, el loader de la disciplina. */}
                  {!imgLoaded[index] && (
                    <Box position="absolute" inset="0" display="flex" alignItems="center" justifyContent="center">
                      {loader ?? comicLoaderPorColor(themeColor)}
                    </Box>
                  )}
                </>
              ) : (
                <Flex
                  w="100%"
                  h="100%"
                  align="center"
                  justify="center"
                  direction="column"
                  gap={2}
                  px={4}
                  textAlign="center"
                  bg="rgba(8,13,30,0.55)"
                  border={`1px dashed ${themeColor}44`}
                  borderRadius="2xl"
                >
                  {/* Sin emoji: si no hay ilustración, solo el aviso en texto. */}
                  <Text color={`${themeColor}cc`} fontSize="sm" fontStyle="italic">
                    Viñeta {index + 1} próximamente
                  </Text>
                </Flex>
              )}
            </Box>
            )}

            {imgReady && (
            <Box
              // Envoltorio de la columna de texto: coge el hueco que le da la
              // fila y sirve de ancla a la barra de scroll pintada a mano (va al
              // final de este bloque). El que scrollea es el hijo, no este.
              position="relative"
              flex="1"
              minW={0}
              w={{ base: "100%", md: "auto" }}
              alignSelf={{ base: "auto", md: "stretch" }}
              maxH={{ base: "none", md: "100%" }}
              minH={0}
              display="flex"
            >
            <Box
              ref={textScrollRef}
              flex="1"
              minW={0}
              // ESCRITORIO: contenedor con su propio scroll vertical. El texto
              // arranca arriba (flex-start) con un margen superior constante,
              // así que empieza siempre en el mismo sitio sin cortarse.
              // MÓVIL: sin scroll propio — el texto fluye entero dentro de la
              // caja (que crece) y se recorre scrolleando la pantalla.
              maxH={{ base: "none", md: "100%" }}
              minH={0}
              // `scroll` (no `auto`): el carril de la barra está SIEMPRE ahí, así
              // que se ve de un vistazo que la columna de texto es scrollable.
              overflowY={{ base: "visible", md: "scroll" }}
              overflowX="hidden"
              display="flex"
              flexDirection="column"
              justifyContent="flex-start"
              pt={{ base: 0, md: 6 }}
              pb={{ base: 9, md: 6 }}
              // pl > 0 SIEMPRE: el texto arranca alineado a la izquierda y su
              // glow (textShadow) se extiende hacia la izquierda; con pl:0 +
              // overflowX:hidden ese halo se recortaba en seco contra el borde
              // del contenedor (una raya vertical de luz cortada, poco pro).
              // El padding le da aire para que la luz respire sin recortarse.
              pl={{ base: 5, md: 4 }}
              // 14 (56px) en escritorio = los 4 de antes + los 10 que se le
              // quitaron a la fila. El texto queda donde estaba; lo que se ha
              // movido a la derecha es la barra de scroll.
              pr={{ base: 5, md: 14 }}
              sx={{
                ...textoSx,
                // Mientras quede texto por bajar, las últimas líneas visibles se
                // funden hacia transparente: se VE que el texto sigue. Es una
                // máscara sobre las letras, no un velo sobre la foto.
                ...(textoScroll.hay && !textoScroll.alFinal
                  ? {
                      maskImage: "linear-gradient(to bottom, black calc(100% - 64px), transparent 100%)",
                      WebkitMaskImage: "linear-gradient(to bottom, black calc(100% - 64px), transparent 100%)",
                    }
                  : {}),
              }}
            >
              {/* Aviso discreto de «ya la habías leído» (tick + LEÍDA), justo
                  encima del antetítulo/título. */}
              {leida?.(index) && (
                <AvisoLeida color={tituloColor} textShadow={tituloShadow} />
              )}

              {/* Encabezado opcional (antetítulo + título + separador) */}
              {current.eyebrow && (
                <Text color={tituloColor} fontSize={{ base: "xs", md: "sm" }} fontWeight={700} letterSpacing="0.14em"
                      textTransform="uppercase" mb={2} textAlign={{ base: "center", md: "left" }}
                      style={{ textShadow: tituloShadow }}>
                  {textoBorroso ? current.eyebrow : <LetrasVivas key={`e${index}`} texto={current.eyebrow} entrada onda={false} pasoEntrada={0.012} />}
                </Text>
              )}
              {current.titulo && (
                <Text color={tituloColor} fontSize={{ base: "2xl", md: "3xl" }} fontWeight={700} lineHeight="1.2"
                      mb={{ base: 4, md: 5 }} textAlign={{ base: "center", md: "left" }}
                      style={{ textShadow: tituloShadow }}>
                  {textoBorroso ? current.titulo : <LetrasVivas key={`t${index}`} texto={current.titulo} entrada onda={false} pasoEntrada={0.018} />}
                </Text>
              )}

              {/* Las claves de la viñeta: cajas blancas ENCIMA del texto, para
                  leerse lo esencial en tres segundos. Mismo bloque que las
                  fichas de Fisiología. */}
              <ClavesRapidas claves={current.claves} accent={themeColor} tinta={clavesTinta} />

              {/* Cada bloque se pinta con separación (línea en blanco) respecto
                  al anterior. Con `separarFrases`, además, cada frase (tras un
                  punto) es su propio bloque → texto más aireado y limpio. */}
              {(separarFrases
                ? current.paragraphs
                    .flatMap((p) => p.split(SALTO_DE_FRASE))
                    .map((s) => s.trim())
                    .filter(Boolean)
                : current.paragraphs
              ).map((bloque, i) => (
                <Text
                  key={i}
                  color={textColor ?? themeColor}
                  // Tamaño ÚNICO del texto de lectura en TODA la app (cómics,
                  // ilustraciones y boxes de lectura): siempre igual y bien visible.
                  // `textSize` lo puede bajar puntualmente (astrología en su intro).
                  fontSize={textSize ?? { base: "2xl", md: "3xl" }}
                  lineHeight="1.9"
                  letterSpacing="0.02em"
                  textAlign={{ base: "center", md: "left" }}
                  fontWeight="400"
                  mt={i === 0 ? 0 : { base: 5, md: 6 }}
                  // `textoBorroso`: el cuerpo se difumina (el título NO) para
                  // despertar curiosidad en la página pública. `select: none` +
                  // aria-hidden para que no se pueda copiar ni leer por detrás.
                  aria-hidden={textoBorroso ? true : undefined}
                  style={
                    textoBorroso
                      ? { textShadow, filter: "blur(6px)", userSelect: "none", pointerEvents: "none" }
                      : { textShadow }
                  }
                >
                  {/* Las palabras entran en un visto y no visto (≈0,9 s de cascada
                      por bloque, sea cual sea su largo, cada palabra se desvela
                      con calma en ~1 s y se solapa con la siguiente): la
                      sensación es de paz, no de prisa. El texto ya se lee a media
                      luz desde el principio, así que no hace esperar. Con el cuerpo borroso (escaparate)
                      no se anima. */}
                  {textoBorroso ? bloque : (() => {
                    // Con `destacadas`, la entrada va por ORDEN: título → frases destacadas → texto.
                    const nDest = !separarFrases ? (current.destacadas ?? 0) : 0;
                    const base = fotoMagica ? 0.6 : 0;
                    if (nDest <= 0) return <PalabrasVivas key={`${index}-${i}`} texto={bloque} total={0.9} duracion={1} retraso={base + i * 0.3} />;
                    const tTitulo = current.titulo ? 0.2 + current.titulo.length * 0.018 + 0.45 : 0; // lo que tarda el título en escribirse
                    const esDest = i < nDest;
                    const retraso = esDest
                      ? base + tTitulo + i * 0.45
                      : base + tTitulo + nDest * 0.45 + 0.35 + (i - nDest) * 0.3;
                    return <PalabrasVivas key={`${index}-${i}`} texto={bloque} total={esDest ? 0.7 : 0.9} duracion={1} retraso={retraso} />;
                  })()}
                </Text>
              ))}
              {/* Contenido extra de la página (p.ej. el mini-test del elemento). */}
              {pageExtra && (() => {
                const extra = pageExtra(index, { goNext, isLast });
                return extra ? <Box mt={{ base: 6, md: 7 }}>{extra}</Box> : null;
              })()}
            </Box>
            {/* La barra: fuera de la caja que scrollea (si fuera dentro, subiría
                y bajaría con el texto) y pegada a su borde derecho. */}
            <BarraScrollTexto
              contenedorRef={textScrollRef}
              color={sbColor}
              vineta={index}
              onMedida={(hay, alFinal) =>
                setTextoScroll((s) => (s.hay === hay && s.alFinal === alFinal ? s : { hay, alFinal }))
              }
            />
            </Box>
            )}
          </Flex>

          {/* Línea de luz inferior (se oculta con `sinSombra`). */}
          {!sinSombra && (
          <Box
            position="absolute"
            bottom="-1px"
            left="15%"
            right="15%"
            h="1px"
            bgGradient={`linear(to-r, transparent, ${themeColor}aa, transparent)`}
            zIndex={3}
          />
          )}

          {/* Contador de página. Usa el color del texto (si se pasó, p.ej. el
              verde oscuro de Nutrición) para que sea legible sobre fotos claras;
              si no, cae en el acento como el resto de cómics. */}
          {/* Con una sola viñeta no hay nada que contar: sin «1 / 1». */}
          {total > 1 && (
          <Text
            position="absolute"
            bottom={{ base: 2, md: 3 }}
            right={{ base: 3, md: 4 }}
            color={`${textColor ?? themeColor}99`}
            fontSize={{ base: "xs", md: "sm" }}
            fontStyle="italic"
            letterSpacing="0.18em"
            style={{ textShadow: glowTextSoft }}
            zIndex={3}
          >
            {index + 1} / {total}
          </Text>
          )}
        </Box>
      </ModalBody>
    </>
  );
}

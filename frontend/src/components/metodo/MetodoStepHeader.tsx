import React, { useLayoutEffect, useRef, useState } from "react";
import { FlechaBonita } from "../global/FlechaBonita";
import { Box, Flex, Text, Tooltip } from "@chakra-ui/react";
import { FONDO_PAGINA_TURQUESA, astrologiaNom, astrologiaTxt, ayurvedaNom, ayurvedaTxt, cabalaNom, cabalaTxt, culturaNom, fisiologiaNom, neuropsicologiaNom, nutricionNom, tcmNom, tcmTxt } from "../../GlobalVariables";
import { DisciplinaBgLayer, hasDisciplinaBg } from "../global/DisciplinaBgLayer";
import { LetrasVivas } from "../global/LetrasVivas";
import { SpaceBg, CieloVivo } from "./SpaceBg";
import { cuandoSinComic } from "../../hooks/cuandoSinComic";
import { CursosPsicologiaModal } from "./CursosPsicologiaModal";
import { useT } from "../../i18n";
import { focoBlanco } from "../global/foco";
import { useLocation, useNavigate } from "react-router-dom";
import { claveDeSlug, rutaCamino } from "../../data/camino";
import { MARCA as MARCA_PESTANA } from "../global/TituloPestana";
import { disciplinaByKey } from "../../data/adminDisciplinas";

interface StepButton {
  label: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  /** Texto que aparece al pasar el ratón cuando está deshabilitado. */
  disabledTooltip?: string;
  /** Botón más compacto (menos padding y letra), p.ej. «Volver al curso». */
  small?: boolean;
  /** Lo pone el header en modo `dense`: botón algo más bajo que el normal,
   *  pero sin llegar a la letra diminuta de `small`. */
  dense?: boolean;
  /** Pinta una flecha SVG de verdad (no el carácter «→/←»): a la derecha del
   *  texto si es «next», a la izquierda si es «prev». Usa la etiqueta sin flecha. */
  arrow?: "prev" | "next";
  /** Color propio de texto/borde del botón (sobreescribe el color del header).
   *  Útil para un botón que lleva a otra disciplina y quiere lucir su color. */
  btnColor?: string;
  /** Fondo sólido propio del botón (p.ej. el bg de la disciplina de destino). */
  btnBg?: string;
  /** Nombre para lectores de pantalla cuando el botón no lleva texto visible. */
  ariaLabel?: string;
}

/** El marco de foto de ILUSTRACIONES (el mismo de la portada y /materiales). */
const IconoIlustraciones = ({ color }: { color: string }) => (
  <Box as="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"
       w={{ base: "22px", md: "24px" }} h={{ base: "22px", md: "24px" }} fill={color} flexShrink={0} display="block">
    <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z" />
  </Box>
);

/** Flecha de los botones prev/next del header: SOLO en el móvil, donde el
 *  botón se queda sin nombre. En el ordenador no sale (el botón ya dice a
 *  dónde va con su nombre), y nunca es el chevron «‹ ›». */
const ArrowIcon = ({ dir }: { dir: "prev" | "next" }) => (
  <FlechaBonita dir={dir} size="24px" grosor={1.8} display={{ base: "block", md: "none" }} />
);

/** Glow del box del header cuando lleva el fondo de la disciplina (Astrología,
 *  Cábala…). Se exporta para que las cajas de la MISMA página puedan llevar
 *  exactamente el mismo halo que el header en vez de una sombra propia. */
export const glowHeaderDisciplina = (_color: string) =>
  "none";

interface MetodoStepHeaderProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  bgColor: string;     // color sólido del círculo del icono (y fondo si no hay disciplinaBg)
  color: string;       // color del título, botones, borde, glow
  maxW?: string;
  mb?: any;
  /** Nombre de la disciplina (Astrología, Hinduismo, Medicina China...).
   *  Si tiene fondo propio definido en DisciplinaBgLayer, se usa para el box
   *  cuadrado y el círculo del icono. Sustituye al antiguo prop `space`. */
  nom?: string;
  /** Legacy: equivalente a nom={astrologiaNom}. Mantener para no romper páginas. */
  space?: boolean;
  prev?: StepButton;
  next?: StepButton;
  extra?: StepButton;  // botón opcional adicional (ej: "Cómic")
  /** Segundo botón central, a la derecha de `extra`. Lo usan las páginas que
   *  necesitan DOS atajos en medio (p.ej. Cábala: «El Árbol» + «Ilustraciones»,
   *  que nunca debe faltar en sus headers). */
  extra2?: StepButton;
  /** Título más pequeño (p.ej. en los tests, cuyos nombres son largos y deben
   *  caber en el header). */
  compact?: boolean;
  /** Indicador de progreso: paso actual / total. Pinta una fila de puntos. */
  step?: { current: number; total: number };
  /** Etiqueta libre de número de página junto al título (p.ej. "2/"). */
  pageLabel?: string;
  /** Título un poco más grande y con más alto de línea (~15-20px extra),
   *  p.ej. en la página de lección. No afecta a las páginas que no lo pasen. */
  tallTitle?: boolean;
  /** Oculta el botón "Cursos" que Psicología añade por defecto. Útil en páginas
   *  donde ya se está dentro de un curso (lección, módulos). */
  hideCursos?: boolean;
  /** Sin halo ni sombra de letra (las páginas de los cursos). */
  sinLuz?: boolean;
  /** Foto de fondo propia en lugar del cielo de Astrología (el mármol del camino). */
  fondoFoto?: string;
  /** El título va SIEMPRE en una sola línea: si a su tamaño natural no cabe,
   *  se encoge (paso a paso) hasta que quepa. Nunca salta a dos líneas ni se
   *  trunca. Ignora el modo `tituloUniforme` de las disciplinas (que sí
   *  permite dos líneas). Usado en la página de lección (/aprendizaje/leccion). */
  fitTitle?: boolean;
  /** Multiplica el tamaño NATURAL del título de `fitTitle` (1 = el de siempre).
   *  El auto-encogido sigue funcionando igual: esto solo sube el techo del que
   *  parte. Lo usa la página de lección, que va un 20% más grande que el resto
   *  del recorrido porque ahí el texto es lo único que hay. */
  titleScale?: number;
  /** Sombra/glow del box completo. Si se pasa, sustituye al glow por defecto
   *  (útil para darle un brillo propio a una página, p.ej. dorado). */
  boxShadow?: string;
  /** Deja que el título ocupe VARIAS LÍNEAS en vez de encogerse hasta caber en
   *  una. Es la excepción, no la norma: solo para páginas cuyo título es una
   *  frase de verdad (los programas), donde encogerlo lo dejaba diminuto. */
  multiline?: boolean;
  /** Header de perfil bajo: menos padding, título más pequeño, menos hueco
   *  antes de los botones y botones algo más bajos. Para páginas donde el
   *  contenido manda y el header solo tiene que orientar (p.ej. «Diseña tu
   *  día»). A diferencia de `compact`, SÍ se aplica en las disciplinas de
   *  título uniforme (TCM, Fisiología, Nutrición, Cábala, Cultura). */
  dense?: boolean;
}

const StepBtn = ({ label, color, onClick, disabled, icon, disabledTooltip, whiteBg, small, dense, arrow, btnColor, btnBg, soloFlecha, ariaLabel, sinLuz }: StepButton & { color: string; bgColor: string; whiteBg?: boolean; soloFlecha?: "prev" | "next"; sinLuz?: boolean }) => {
  // Colores efectivos: si el botón trae los suyos (p.ej. lleva a otra disciplina),
  // mandan sobre los del header. `c` = texto/borde; `fillBg` = fondo.
  const c = btnColor ?? color;
  // Interior del botón teñido con el color de la disciplina (no blanco neutro):
  // sobre fondos cálidos (Cábala, TCM…) un velo blanco se percibe azulado por
  // contraste. TCM mantiene su blanco a propósito (whiteBg).
  const baseBg = btnBg ?? (whiteBg ? "rgba(255,255,255,0.14)" : `${c}1a`);
  const hoverBg = btnBg ?? (whiteBg ? "rgba(255,255,255,0.12)" : `${c}2b`);
  const activeBg = btnBg ?? (whiteBg ? "rgba(255,255,255,0.18)" : `${c}38`);
  const btn = (
    <Box
      as="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      // Botón lateral (anterior/siguiente): en MÓVIL se queda redondo con solo
      // la flecha, y de `md` en adelante recupera su ancho y su nombre. El
      // reparto lo hace el CSS (no un `useBreakpointValue`): así sale bien ya en
      // el primer fotograma, sin el parpadeo de pintar el nombre y quitarlo.
      px={soloFlecha
        ? (small ? { base: 2, md: 3.5 } : dense ? { base: 3, md: 6 } : { base: 3.5, md: 8 })
        : small ? { base: 2, md: 3.5 } : dense ? { base: 2.5, sm: 4, md: 6 } : { base: 3, sm: 5, md: 8 }}
      py={small ? { base: 1, md: 1.5 } : dense ? { base: 1.5, md: 2 } : { base: 2, md: 3 }}
      borderRadius="full"
      bg={disabled ? (whiteBg ? "rgba(255,255,255,0.14)" : `${c}12`) : baseBg}
      border={`1.5px solid ${disabled ? c + "22" : `${c}aa`}`}
      color={disabled ? `${c}44` : c}
      fontFamily="'EB Garamond', serif"
      fontSize={small ? { base: "2xs", md: "xs" } : dense ? { base: "xs", sm: "sm", md: "sm" } : { base: "sm", sm: "md", md: "md" }}
      letterSpacing={{ base: "0.02em", md: "0.05em" }}
      fontStyle="italic"
      cursor={disabled ? "not-allowed" : "pointer"}
      // transition mucho más rápida (80ms) para que el feedback visual sea
      // casi instantáneo al pulsar. background/border/box-shadow son las
      // propiedades que pintan el "pressed".
      transition="background 0.08s ease, border-color 0.08s ease, box-shadow 0.08s ease, color 0.08s ease, transform 0.08s ease"
      boxShadow={disabled || sinLuz ? "none" : `0 0 22px ${c}44, inset 0 0 12px ${c}22`}
      // En el header de TCM (whiteBg) el texto lleva una sombra granate oscura
      // para contrastar con el fondo de la disciplina.
      textShadow={whiteBg && !disabled ? "0 1px 4px rgba(58,10,10,0.95), 0 2px 10px rgba(58,10,10,0.85), 0 0 5px rgba(58,10,10,0.8)" : undefined}
      // touch-action: manipulation elimina el delay de 300ms del navegador
      // móvil (que estaba esperando un posible double-tap zoom). user-select
      // none + WebkitTapHighlightColor transparente quitan el rectángulo gris
      // de highlight de iOS/Android que da sensación de "delay".
      sx={{
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
        userSelect: "none",
      }}
      _hover={disabled ? undefined : {
        bg: hoverBg,
        borderColor: `${c}cc`,
        boxShadow: sinLuz ? "none" : `0 0 30px ${c}33, 0 0 30px ${c}44`,
      }}
      // _active: feedback inmediato al pulsar (móvil y desktop).
      _active={disabled ? undefined : {
        bg: activeBg,
        borderColor: c,
        transform: "scale(0.96)",
        boxShadow: sinLuz ? "none" : `0 0 42px ${c}66`,
      }}
      // Sin texto visible, el botón se queda mudo para los lectores de pantalla:
      // se le pone de nombre la etiqueta que llevaba (sin la flecha del texto).
      aria-label={ariaLabel ?? (soloFlecha && typeof label === "string" ? label.replace(/[←→]/g, "").trim() || undefined : undefined)}
      whiteSpace="nowrap"
      overflow="hidden"
      textOverflow="ellipsis"
      display="inline-flex"
      alignItems="center"
      gap={{ base: 1, md: 2 }}
      minW={0}
      flex="0 1 auto"
    >
      {soloFlecha ? (
        <>
          {soloFlecha === "prev" && <ArrowIcon dir="prev" />}
          {/* El nombre desaparece en móvil: en una fila de tres botones, «← Los
              elementos» y «Planetas →» se estrujaban hasta quedar ilegibles. El
              de en medio (Cómic, Ilustraciones, Cursos…) sí lo conserva: ese no
              se adivina por una flecha. */}
          <Box as="span" display={{ base: "none", md: "inline-flex" }} alignItems="center" gap={2} minW={0}>
            {icon}
            {label}
          </Box>
          {soloFlecha === "next" && <ArrowIcon dir="next" />}
        </>
      ) : (
        <>
          {arrow === "prev" && <ArrowIcon dir="prev" />}
          {icon}
          {label}
          {arrow === "next" && <ArrowIcon dir="next" />}
        </>
      )}
    </Box>
  );

  if (disabled && disabledTooltip) {
    return (
      <Tooltip
        label={disabledTooltip}
        placement="top"
        hasArrow
        bg="rgba(8,13,30,0.95)"
        color="white"
        fontFamily="'EB Garamond', serif"
        fontSize="sm"
        fontStyle="italic"
        px={3}
        py={2}
        borderRadius="md"
        border={`1px solid ${color}55`}
        boxShadow={`0 0 14px ${color}55, 0 6px 20px rgba(0,0,0,0.5)`}
        sx={{ "--popper-arrow-bg": "rgba(8,13,30,0.95)" }}
        openDelay={120}
      >
        {/* span necesario porque Tooltip no funciona en elementos disabled */}
        <Box as="span" display="inline-flex" tabIndex={0}>
          {btn}
        </Box>
      </Tooltip>
    );
  }

  return btn;
};

/**
 * El hueco entre el header y lo primero que viene debajo (casi siempre la primera línea de texto
 * blanco) es SIEMPRE el mismo en todas las páginas: 24 px en móvil y 32 px en ordenador, que es el
 * de la Introducción de Astrología (gap 6 / 8). Cada página ponía el suyo (gap 4…16 en el
 * contenedor, mb en el header…), así que se medía distinto de una a otra.
 *
 * Se mide lo que hay realmente (offsetTop, que no se deja engañar por las animaciones de entrada)
 * y se ajusta el margen inferior de la pieza del header hasta dejarlo en el valor común. Solo
 * actúa si la pieza está en una columna (flex/grid) y tiene debajo un hermano normal; si no, no
 * toca nada. Se repite al redimensionar y cuando la página añade contenido.
 */
const ESPACIO_BAJO_HEADER = { base: 24, md: 32 };

function useEspacioBajoHeader(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const esColumna = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      return cs.display === "grid" || ((cs.display === "flex" || cs.display === "inline-flex") && cs.flexDirection.startsWith("column"));
    };

    // La «pieza» del header: él mismo o, si va envuelto (Reveal…), su envoltorio, hasta llegar a
    // la columna que lo contiene. Solo se sube mientras sea el primer hijo (un envoltorio).
    const buscarPieza = (): HTMLElement | null => {
      let pieza: HTMLElement = root;
      for (let i = 0; i < 4; i++) {
        const padre = pieza.parentElement;
        if (!padre || padre === document.body) return null;
        if (esColumna(padre)) return pieza;
        if (padre.firstElementChild !== pieza) return null;
        pieza = padre;
      }
      return null;
    };

    const aplicar = () => {
      const pieza = buscarPieza();
      if (!pieza) return;
      // El siguiente hermano que ocupa sitio en el flujo (no fijos ni ocultos).
      let sig = pieza.nextElementSibling as HTMLElement | null;
      while (sig) {
        const cs = getComputedStyle(sig);
        if (cs.display !== "none" && cs.position !== "fixed" && cs.position !== "absolute" && sig.offsetHeight > 0) break;
        sig = sig.nextElementSibling as HTMLElement | null;
      }
      if (!sig || sig.offsetParent !== pieza.offsetParent) return;
      const objetivo = window.matchMedia("(min-width: 48em)").matches ? ESPACIO_BAJO_HEADER.md : ESPACIO_BAJO_HEADER.base;
      pieza.style.marginBottom = "0px";
      const natural = sig.offsetTop - (pieza.offsetTop + pieza.offsetHeight);
      pieza.style.marginBottom = `${objetivo - natural}px`;
    };

    aplicar();
    const raf = requestAnimationFrame(aplicar);
    const tardia = window.setTimeout(aplicar, 400);
    window.addEventListener("resize", aplicar);
    // Si la página pinta su contenido después (carga de datos), se vuelve a ajustar.
    const contenedor = root.parentElement?.parentElement ?? root.parentElement;
    const mo = contenedor ? new MutationObserver(aplicar) : null;
    mo?.observe(contenedor!, { childList: true });
    const ro = new ResizeObserver(aplicar);
    ro.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tardia);
      window.removeEventListener("resize", aplicar);
      mo?.disconnect();
      ro.disconnect();
    };
  }, [ref]);
}

export function MetodoStepHeader({
  icon,
  title,
  bgColor,
  color,
  maxW = "850px",
  mb = { base: 10, md: 12 },
  nom,
  space = false,
  prev: prevProp,
  next: nextProp,
  extra: extraProp,
  extra2: extra2Prop,
  compact = false,
  step,
  pageLabel,
  boxShadow,
  tallTitle = false,
  hideCursos = false,
  sinLuz: sinLuzProp = false,
  fondoFoto,
  fitTitle = false,
  titleScale = 1,
  multiline = false,
  dense = true,
}: MetodoStepHeaderProps) {
  const t = useT();
  // Un header SIEMPRE tiene sus dos botones, el de la izquierda y el de la derecha. Si la
  // página no pone el suyo (la primera de un recorrido no tiene anterior; la última, siguiente),
  // el que falta lleva al CAMINO de la disciplina.
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const claveCamino = claveDeSlug(pathname.match(/^\/metodo\/([a-z]+)/i)?.[1]?.toLowerCase());
  const alCamino = claveCamino ? () => navigate(rutaCamino(claveCamino)) : null;
  // El círculo del centro: el icono de la disciplina, que SIEMPRE lleva a su camino (así quien
  // quiera volver puede, desde cualquier página del recorrido).
  const discCirculo = claveCamino ? disciplinaByKey(pathname.match(/^\/metodo\/([a-z]+)/i)?.[1]?.toLowerCase() ?? "") : undefined;
  // Recordamos el título del paso en que se quedó, para el botón «Continuar: …» de /home.
  const { search } = useLocation();
  React.useEffect(() => {
    if (typeof title !== "string" || !title.trim()) return;
    try { localStorage.setItem("ultimoRecorridoTitulo", JSON.stringify({ ruta: pathname + search, titulo: title.trim() })); } catch { /* noop */ }
  }, [title, pathname, search]);
  // La pestaña del navegador dice en qué paso está: «Casas · María Escribano».
  React.useEffect(() => {
    if (typeof title !== "string" || !title.trim()) return;
    document.title = `${title.trim()} · ${MARCA_PESTANA}`;
  }, [title, pathname]);
  const prev = prevProp ?? (alCamino ? { label: `← ${t("metodo.header.alCamino")}`, onClick: alCamino } : undefined);
  const next = nextProp ?? (alCamino ? { label: `${t("metodo.header.alCamino")} →`, onClick: alCamino } : undefined);
  // Tamaño natural del título de `fitTitle`, en px y ya escalado.
  const pxTitulo = (n: number) => `${Math.round(n * titleScale)}px`;
  // Si pasas `nom` y esa disciplina tiene fondo propio, lo usamos. El antiguo
  // prop `space` se mantiene como alias para Astrología.
  const headerNom = nom ?? (space ? astrologiaNom : undefined);
  // Astrología, por ahora, sin luz: sin halo en la caja, sin la luz que recorre el título y sin brillo en los botones.
  const sinLuz = sinLuzProp || headerNom === astrologiaNom;
  const useDiscBg = !!headerNom && hasDisciplinaBg(headerNom);
  // En el header de Medicina China los botones llevan un fondo blanco mínimo
  // (casi transparente) para que el texto se lea sobre su fondo.
  const btnWhiteBg = headerNom === tcmNom;
  // En TCM queremos que TODOS los títulos del recorrido salgan igual de grandes:
  // desactivamos el auto-encogido (que hacía más pequeños los títulos largos como
  // «Los Cinco Elementos») y, si no cabe en una línea, dejamos que envuelva.
  const tituloUniforme = headerNom === tcmNom || headerNom === fisiologiaNom || headerNom === nutricionNom || headerNom === cabalaNom || headerNom === culturaNom;
  // En todo el recorrido de Psicología, el header lleva un botón "Cursos" que
  // abre la pantalla completa con los cursos orientativos de la disciplina.
  const isPsico = headerNom === neuropsicologiaNom;
  // El botón "Cursos" de Psicología puede ocultarse en páginas concretas.
  // (dic-2026) El botón «Cursos» ya no sale en ningún header de Psicoeducación, a petición de María.
  const showPsicoCursos = false && isPsico && !hideCursos;
  const [cursosOpen, setCursosOpen] = useState(false);
  // El botón «Ilustraciones» YA NO sale en ningún header del recorrido (dic-2026): quedan anterior, el de en medio
  // (Cómic, Cursos…) y siguiente. Las páginas aún lo pasan; aquí se descarta.
  const esIlus = (b?: StepButton) => !!b && b.label === t("metodo.ilustraciones");
  const extra = esIlus(extraProp) ? undefined : extraProp;
  const extra2 = esIlus(extra2Prop) ? undefined : extra2Prop;
  // Astrología, Ayurveda, Medicina China y Cábala: el botón «Ilustraciones»
  // lleva el icono del marco de foto a la IZQUIERDA del nombre, y en el móvil
  // se queda en el icono solo (la palabra no cabía). Lo decide el header (no
  // cada página), así que las páginas siguen pasando su `label` de siempre,
  // que queda de aria-label.
  const ilusColor = headerNom === astrologiaNom ? (fondoFoto ? color : astrologiaTxt)
    : headerNom === ayurvedaNom ? ayurvedaTxt
    : headerNom === tcmNom ? tcmTxt
    : headerNom === cabalaNom ? cabalaTxt
    : undefined;
  const extraFinal = extra && ilusColor && extra.label === t("metodo.ilustraciones")
    ? {
        ...extra,
        label: (
          <>
            <IconoIlustraciones color={ilusColor} />
            <Box as="span" display={{ base: "none", md: "inline" }}>{t("metodo.ilustraciones")}</Box>
          </>
        ),
        ariaLabel: t("metodo.ilustraciones"),
        icon: undefined,
      }
    : extra;
  // ── MÓVIL: los botones de paso van SIN nombre, solo la flecha ──────────
  // En el móvil la fila de botones no cabe: «← Los elementos» + «Planetas →»
  // se estrujaban hasta quedar en dos etiquetas ilegibles pegadas. De md hacia
  // abajo, los botones «anterior» y «siguiente» se quedan en la flecha sola
  // (redonda), que es lo único que hace falta para saber a dónde llevan. Los
  // botones de en medio (Cómic, Ilustraciones, Cursos…) SÍ conservan su
  // nombre: son los que no se adivinan.
  // (El reparto móvil/escritorio lo hace el CSS dentro de StepBtn.)
  // bgColor suele venir con alpha pegado (#RRGGBBaa). Para el textShadow
  // queremos solo #RRGGBB y aplicar nuestras propias alphas.
  const bgHex = bgColor.length >= 7 ? bgColor.slice(0, 7) : bgColor;

  // ── Ajuste del título (TODOS los headers) ─────────────────────────────
  // Regla de la casa: el título va SIEMPRE en UNA sola línea, entero y sin
  // «…». Se pinta a su tamaño natural (el token de Chakra de más abajo) y solo
  // si no cabe se encoge píxel a píxel hasta que quepa. Ni dos líneas, ni
  // recortes: el tamaño se adapta al hueco, no al revés.
  //
  // La medición es imperativa (se escribe `style.fontSize` en el nodo) y NO
  // guarda estado: así no hay re-render por cada píxel ni el bucle infinito de
  // «mido → cambio tamaño → el observer vuelve a medir» que hubo antes.
  const titleWrapperRef = useRef<HTMLDivElement>(null);
  // TÍTULO CON MAGIA: en TODOS los recorridos (/metodo/…), Cultura incluida, el título no aparece puesto: sus letras suben, se enfocan y se
  // encienden en cadena, y una luz las recorre una vez. La luz va pegada a la entrada (cada letra se ilumina al aparecer), así que
  // todo dura poco. Arranca cuando el header ya casi ha entrado (0,25 s). Astrología no pasa `nom` (usa `space`).
  // Fuera del recorrido (portadas públicas, cursos, materiales) el título sigue
  // como siempre.
  const ruta = typeof window !== "undefined" ? window.location.pathname : "";
  const enRecorrido = ruta.startsWith("/metodo/");
  // Los cursos de cada disciplina (/aprendizaje/cursos/…) y sus presentaciones
  // públicas (/d/…) llevan la misma magia, en TODAS las disciplinas.
  // El camino de cada disciplina (/camino/<slug>) también: su nombre entra igual que en el recorrido.
  const enPublica = ruta.startsWith("/aprendizaje/cursos/") || ruta.startsWith("/d/") || ruta.startsWith("/camino/");
  const tituloMagico = typeof title === "string" && (enRecorrido || enPublica) && (!!nom || !!space) && !sinLuz;
  // Se activa PARA un título concreto: si el header sigue montado y cambia de
  // título (p. ej. de una sefirá a la siguiente), el nuevo entra de cero.
  const [tituloActivoPara, setTituloActivoPara] = useState<string | null>(null);
  const tituloActivo = typeof title === "string" && tituloActivoPara === title;
  React.useEffect(() => {
    if (!tituloMagico || typeof title !== "string") return;
    // Si hay un cómic de entrada delante (portadas de disciplina), el título
    // espera a que se cierre: si no, se animaría detrás y nadie lo vería.
    return cuandoSinComic(() => setTituloActivoPara(title), 250);
  }, [tituloMagico, title]);
  const headerBoxRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const wrapper = titleWrapperRef.current;
    if (!wrapper) return;
    // Si el título puede envolver, no hay nada que encoger: cabe siempre.
    if (multiline) return;
    const ajustar = () => {
      const el = wrapper.querySelector("p, .chakra-text") as HTMLElement | null;
      if (!el) return;
      el.style.fontSize = ""; // se vuelve al tamaño natural antes de medir
      const natural = parseFloat(window.getComputedStyle(el).fontSize);
      if (!natural) return;
      // Suelo: por muy largo que sea el título no baja de aquí (mejor un pelín
      // apretado que ilegible). Con el 45 % nunca se ha llegado a tocar.
      const min = Math.max(14, Math.round(natural * 0.45));
      let size = natural;
      while (size > min && el.scrollWidth > el.clientWidth + 1) {
        size = Math.max(min, size - 1);
        el.style.fontSize = `${size}px`;
      }
    };
    const raf = requestAnimationFrame(ajustar);
    // Segunda pasada en diferido: en el primer frame los botones del header
    // («Volver al curso», el número de página…) pueden no haber ocupado aún su
    // sitio, así que el hueco del título todavía no es el definitivo. Medir solo
    // una vez es justo lo que dejaba títulos cortados con «…».
    const tardia = window.setTimeout(ajustar, 300);
    // Al cambiar el ancho del header (girar el móvil, redimensionar) se vuelve a
    // medir. Se mira SOLO el ancho: el alto cambia al encoger la letra y
    // reaccionar a eso sería morderse la cola.
    let anchoPrev = headerBoxRef.current?.getBoundingClientRect().width ?? 0;
    const ro = new ResizeObserver((entries) => {
      const ancho = entries[0]?.contentRect.width ?? 0;
      if (Math.abs(ancho - anchoPrev) < 1) return;
      anchoPrev = ancho;
      ajustar();
    });
    if (headerBoxRef.current) ro.observe(headerBoxRef.current);
    // La tipografía (EB Garamond) suele cargar DESPUÉS del primer pintado y el
    // texto cambia de ancho: se mide otra vez cuando esté lista.
    document.fonts?.ready.then(ajustar).catch(() => {});
    return () => { cancelAnimationFrame(raf); window.clearTimeout(tardia); ro.disconnect(); };
  }, [title, fitTitle, tallTitle, titleScale, compact, dense, tituloUniforme, multiline]);
  // TCM quiere sus títulos igual de GRANDES que el resto de disciplinas, así que
  // ignoramos el `compact` que traen sus páginas (era el que los encogía). Fuera
  // de TCM, `compact` sigue funcionando igual (tests con nombres largos).
  const compactEff = tituloUniforme ? false : compact;
  useEspacioBajoHeader(headerBoxRef);
  const circulo = alCamino && discCirculo ? (
              <Box
                as="button"
                type="button"
                onClick={alCamino}
                aria-label={t("metodo.header.alCamino")}
                title={t("metodo.header.alCamino")}
                flexShrink={0}
                display="inline-flex"
                alignItems="center"
                justifyContent="center"
                w={dense ? { base: "34px", md: "40px" } : { base: "38px", md: "46px" }}
                h={dense ? { base: "34px", md: "40px" } : { base: "38px", md: "46px" }}
                borderRadius="full"
                bg={btnWhiteBg ? "rgba(255,255,255,0.14)" : `${color}1a`}
                border={`1.5px solid ${color}aa`}
                color={color}
                cursor="pointer"
                transition="background 0.08s ease, border-color 0.08s ease, box-shadow 0.08s ease, transform 0.08s ease"
                boxShadow={sinLuz ? "none" : `0 0 22px ${color}44, inset 0 0 12px ${color}22`}
                _hover={{ bg: btnWhiteBg ? "rgba(255,255,255,0.12)" : `${color}2b`, borderColor: `${color}cc`, boxShadow: sinLuz ? "none" : `0 0 30px ${color}44` }}
                _active={{ transform: "scale(0.94)" }}
                _focusVisible={focoBlanco}
                sx={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
              >
                {claveCamino === "metodo" ? (
                  // Astrología: en vez de la estrella, el mandala (la silueta teñida con el color de letra del header).
                  <Box
                    aria-hidden
                    w={dense ? { base: "20px", md: "24px" } : { base: "22px", md: "26px" }}
                    h={dense ? { base: "20px", md: "24px" } : { base: "22px", md: "26px" }}
                    bg={color}
                    sx={{
                      WebkitMask: "url(/img/correo/informe-mandala-astrologia.png) center / contain no-repeat",
                      mask: "url(/img/correo/informe-mandala-astrologia.png) center / contain no-repeat",
                    }}
                  />
                ) : (
                  <discCirculo.Icon size={dense ? { base: "18px", md: "22px" } : { base: "20px", md: "24px" }} />
                )}
              </Box>
  ) : null;
  return (
    <>
    <Box
      ref={headerBoxRef}
      position="relative"
      w="100%"
      maxW={maxW}
      mb={mb}
      borderRadius="2xl"
      overflow="hidden"
      bg={useDiscBg ? "transparent" : bgColor}
      border={isPsico || headerNom === nutricionNom || headerNom === ayurvedaNom ? `1px solid ${FONDO_PAGINA_TURQUESA}` : useDiscBg ? "none" : `1px solid ${color}33`}
      boxShadow={
        // Astrología, por ahora, SIN LUZ: ni halo alrededor de la caja ni brillo en sus botones.
        sinLuz ? "none" :
        boxShadow ??
        (useDiscBg
          ? glowHeaderDisciplina(color)
          : `0 4px 20px rgba(0,0,0,0.22), 0 0 16px ${color}2b`)
      }
    >
      {/* Astrología: el cielo VIVO (estrellas que titilan, estrella fugaz, la foto a la deriva), el
          mismo que el de sus cajas. Las demás disciplinas, su foto de siempre. */}
      {useDiscBg && (headerNom === astrologiaNom && !fondoFoto
        ? <SpaceBg overlay="rgba(8,13,30,0.25)" escala={0.45} legible={false} />
        : <DisciplinaBgLayer nom={headerNom!} borderRadius="2xl" imageSrc={fondoFoto} overlay={fondoFoto ? "#00000000" : undefined} />)}
      {useDiscBg && headerNom === astrologiaNom && fondoFoto && <CieloVivo semilla={7} estrellas={16} escala={0.6} fugaces={1} />}

      <Box position="relative" zIndex={1} px={{ base: 4, md: dense ? 10 : 14 }}
           py={dense ? { base: 2.5, md: 3 } : { base: 3, md: 4 }}>
        {/* Cabecera: icono + título. Un pequeño margen superior baja el título
            para que quede ópticamente más centrado dentro del box (detalle de
            calidad; afecta a todos los headers). */}
        <Flex direction="row" align="center" justify="center" gap={dense ? 3.5 : 5}
              mt={dense ? { base: 0.5, md: 1 } : { base: 1.5, md: 2 }}>
          {/* El icono va QUIETO (sin vaivén de subir y bajar), en todos los headers. */}
          {/* En `dense` el icono se encoge con el título (las páginas lo pasan
              a su tamaño normal y no hay que tocarlas una por una). */}
          <Box flexShrink={0} display="flex" alignItems="center" justifyContent="center"
               sx={dense ? { transform: "scale(0.95)", transformOrigin: "center" } : undefined}>
            {icon}
          </Box>
          <Flex align="baseline" gap={{ base: 1.5, md: 2.5 }} minW={0} flexShrink={1}
                mt={{ base: "2px", md: "4px" }}>
            <Box ref={titleWrapperRef} minW={0} flexShrink={1}>
              <Text
                color={color}
                // Tamaño NATURAL del título (el de «cabe de sobra»). Si no
                // cabe, la medición de arriba lo baja px a px; aquí no hay
                // variantes «por si envuelve»: nunca envuelve.
                fontSize={
                  fitTitle
                    ? (tallTitle
                        ? { base: pxTitulo(34), md: pxTitulo(60) }
                        // `dense` también manda cuando el título se mide (los
                        // mismos px que la rama de abajo), así los headers de
                        // Materiales salen todos igual aunque unos midan el
                        // título y otros no.
                        : dense
                        ? { base: pxTitulo(26), md: pxTitulo(42) }
                        : { base: pxTitulo(30), md: pxTitulo(48) })
                    : dense
                    // Modo denso: la CAJA va baja (poco relleno, botones
                    // bajitos), pero la letra del título se queda en un tamaño
                    // que se lee de lejos — casi el normal. Lo que sobraba en
                    // estos headers era el alto, no el texto. Manda sobre
                    // `tituloUniforme`, que es lo que anula el `compact` en
                    // estas disciplinas.
                    ? { base: "26px", md: "42px" }
                    : tallTitle
                    ? (compactEff ? { base: "3xl", md: "4xl" } : { base: "4xl", md: "6xl" })
                    : (compactEff ? { base: "2xl", md: "3xl" } : { base: "3xl", md: "5xl" })
                }
                fontWeight="700"
                letterSpacing="0.05em"
                lineHeight={tallTitle ? "1.75" : "1.3"}
                textAlign="center"
                // SIEMPRE una línea: el ajuste de tamaño se encarga de que
                // quepa, así que ni envuelve ni hace falta cortar con «…».
                // Salvo en `multiline`, donde el título es una frase y lo que
                // queremos es justo lo contrario: que baje de línea.
                whiteSpace={multiline ? "normal" : "nowrap"}
                // Con el título mágico también visible: la luz que recorre las letras
                // lleva un halo (drop-shadow) y con `hidden` se cortaba en seco contra
                // el borde de la caja del texto — un filo cuadrado muy visible.
                overflow={multiline || tituloMagico ? "visible" : "hidden"}
                // El rabito de la "g" (descendente) baja por debajo de la línea
                // base; con overflow:hidden se recortaría. Este padding inferior
                // entra dentro de la zona visible y deja espacio para que se vea
                // entero (Fisiología, Astrología…).
                pb="0.18em"
                style={{
                  textShadow: sinLuz ? "none" : useDiscBg
                    ? `0 1px 3px ${bgHex}f5, 0 0 8px ${bgHex}cc, 0 2px 16px ${bgHex}88`
                    : `0 0 60px ${color}55`,
                }}
              >
                {tituloMagico
                  ? <LetrasVivas key={title as string} texto={title as string} entrada activo={tituloActivo} retraso={0.3} paso={0.035}
                                 pasoEntrada={0.035} periodo={1} altura={0} repetir={false} />
                  : title}
              </Text>
            </Box>
            {step && step.total > 1 && (
              <Text flexShrink={0} color={`${color}aa`} fontSize={{ base: "xs", md: "lg" }} fontWeight="600"
                    letterSpacing="0.06em" whiteSpace="nowrap">
                {step.current}/{step.total}
              </Text>
            )}
            {pageLabel && (
              <Text flexShrink={0} color={`${color}aa`} fontSize={{ base: "xs", md: "lg" }} fontWeight="600"
                    letterSpacing="0.06em" whiteSpace="nowrap">
                {pageLabel}
              </Text>
            )}
          </Flex>
        </Flex>

        {/* Espacio entre título y botones (antes había una raya separadora) */}
        {(prev || next || extra || extra2 || showPsicoCursos) && <Box h={dense ? { base: 3, md: 4 } : { base: 5, md: 7 }} />}

        {/* Botones contextuales — siempre en una sola fila horizontal,
            tanto en móvil como en desktop. Si no caben, los botones se
            encogen (gracias al flex:0 1 auto + minW:0 del StepBtn) en lugar
            de saltar a una segunda fila. */}
        {(prev || next || extra || extra2 || showPsicoCursos) && (() => {
          const bPrev = prev && <StepBtn {...prev} dense={dense} color={color} bgColor={bgColor} whiteBg={btnWhiteBg} sinLuz={sinLuz} soloFlecha={prev.arrow ?? "prev"} />;
          const bNext = next && <StepBtn {...next} dense={dense} color={color} bgColor={bgColor} whiteBg={btnWhiteBg} sinLuz={sinLuz} soloFlecha={next.arrow ?? "next"} />;
          const bExtras = (
            <>
              {extraFinal && <StepBtn {...extraFinal} dense={dense} color={color} bgColor={bgColor} whiteBg={btnWhiteBg} sinLuz={sinLuz} />}
              {extra2 && <StepBtn {...extra2} dense={dense} color={color} bgColor={bgColor} whiteBg={btnWhiteBg} sinLuz={sinLuz} />}
              {showPsicoCursos && <StepBtn label={t("header.cursos")} onClick={() => setCursosOpen(true)} dense={dense} color={color} bgColor={bgColor} whiteBg={btnWhiteBg} sinLuz={sinLuz} />}
            </>
          );
          const hueco = dense ? { base: 2.5, md: 4 } : { base: 3, md: 6 };
          // Sin círculo (fuera del recorrido): la fila de siempre.
          if (!(alCamino && discCirculo)) {
            return (
              <Flex justify="center" align="center" gap={hueco} direction="row" wrap="nowrap">
                {bPrev}{bExtras}{bNext}
              </Flex>
            );
          }
          // Con círculo: tres columnas, y el círculo SIEMPRE en el centro exacto del header. Cada
          // botón ocupa su lado (aunque uno sea más ancho que el otro, el círculo no se mueve):
          // anterior a la izquierda, y a la derecha los extras (Ilustraciones, Cursos…) y el siguiente.
          return (
            <Box display="grid" gridTemplateColumns="minmax(0,1fr) auto minmax(0,1fr)" alignItems="center" columnGap={hueco}>
              <Flex justify="flex-end" align="center" gap={hueco} minW={0}>{bPrev}</Flex>
              {circulo}
              <Flex justify="flex-start" align="center" gap={hueco} minW={0}>{bExtras}{bNext}</Flex>
            </Box>
          );
        })()}
      </Box>
    </Box>
    {showPsicoCursos && <CursosPsicologiaModal isOpen={cursosOpen} onClose={() => setCursosOpen(false)} />}
    </>
  );
}

import React from "react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { FlechaBonita } from "../global/FlechaBonita";
import { Box, Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import type { Vineta } from "./ComicViewer";
import { astrologiaTxt, nutricionBg, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// IntroComicModal — cómic de bienvenida que se muestra la PRIMERA vez que el
// usuario entra en una disciplina (tras pagar). Reutiliza el ComicViewer, y en
// la ÚLTIMA viñeta añade un botón «Gracias, no volver a ver» que confirma la
// intro (el padre persiste el flag `intro_visto` y cierra).
//
//   · onFinish → última viñeta: botón «Gracias, no volver a ver» o el tick.
//                El padre marca intro_visto=true y cierra. No volverá a salir.
//   · onClose  → la X / Escape: cierra sin marcar (podrá reaparecer al reentrar).
// ─────────────────────────────────────────────────────────────────────────

interface IntroComicModalProps {
  isOpen: boolean;
  vinetas: Vineta[];
  /** Viñeta por la que empieza el visor (para abrir directamente en un momento
   *  concreto de una serie más larga). Se pasa tal cual a ComicViewer. */
  initialIndex?: number;
  /** Ya no se usa: el cómic de intro ahora SIEMPRE aparece (no se marca como
   *  visto). Se mantiene opcional por compatibilidad con las llamadas. */
  onFinish?: () => void;
  /** Se llama al cerrar (X / Escape / tick de la última viñeta). Solo cierra;
   *  como no marca «visto», el cómic volverá a salir la próxima vez. */
  onClose: () => void;
  /** Color de acento. Por defecto el dorado de astrología (que usa fondo
   *  estrellado). Ayurveda/TCM pasan el color de su disciplina. */
  themeColor?: string;
  /** Modo disciplina: imagen de fondo propia (p.ej. hinduismo/tcm/fisio). Si se
   *  omite, se usa el fondo estrellado por defecto (astrología). */
  disciplinaBgImage?: string;
  /** Color hex del fondo de la disciplina (para el velo/glow del box). */
  disciplinaBgColor?: string;
  /** Sombra del texto de las viñetas (opcional; ComicViewer tiene su default). */
  textShadow?: string;
  /** Color de la LETRA de las viñetas, si difiere del acento (themeColor). P.ej.
   *  Nutrición: acento claro (nutricionBg) para cajas/líneas y letra oscura
   *  (nutricionTxt) para que se lea sobre el fondo claro. */
  textColor?: string;
  /** Animación de espera mientras cada viñeta carga (por defecto, spinner).
   *  Nutrición pasa aquí su manzana (AppleLoader). */
  loader?: React.ReactNode;
  /** Color de la X de cerrar (se pasa tal cual a ComicViewer). Nutrición la pide
   *  en nutricionTxt, no blanca. */
  cerrarColor?: string;
  /** Si se define (junto a `onContinue`), muestra un botón a la IZQUIERDA de la
   *  X con esta etiqueta (p.ej. "Astrología"). Sirve para pasar directamente al
   *  contenido de la disciplina sin recorrer todo el cómic. */
  continueLabel?: string;
  /** Imagen de fondo SOLO para el botón de continuar (con velo + letra en el
   *  color de acento), sin cambiar el fondo del cómic. Astrología la usa para que
   *  el botón «Historia»/«Astrología» lleve el fondo estrellado con letra crema
   *  en vez del relleno dorado sólido. */
  continueBgImage?: string;
  /** Acción del botón de continuar (arriba, junto a la X). */
  onContinue?: () => void;
  /** Si true, la etiqueta del botón de continuar se ve TAMBIÉN en móvil (por
   *  defecto ahí solo queda la flecha). Cultura la enseña porque el botón lleva
   *  el nombre de la era y es la orientación de dónde estás. */
  continueLabelMovil?: boolean;
  /** Si se define, muestra el botón «volver» (flecha atrás, arriba a la
   *  izquierda) que lo llama. Sirve para regresar al cómic anterior de una
   *  cadena (p.ej. desde «Historia de la Astrología» al «Origen»). */
  onBack?: () => void;
  /** Se llama al TERMINAR el cómic (avanzar más allá de la última viñeta). Si no
   *  se pasa, al terminar se cierra (onClose). Útil para encadenar cómics: el
   *  primero, al acabar, abre el siguiente. */
  onComplete?: () => void;
  /** Si true, se conserva el botón «Saltar» (arriba a la izquierda) AUNQUE haya
   *  botón de continuar. Por defecto, tener `continueLabel` oculta el «Saltar»
   *  para no duplicar; Ayurveda quiere los dos (Saltar entra a la portada, el
   *  botón de continuar también, pero se muestran a juego a ambos lados). */
  mantenerSaltar?: boolean;
  /** Color de la letra/flecha del botón «Saltar» (por defecto blanco). */
  saltarTextColor?: string;
  /** Si true, el botón de continuar («Ayurveda →») usa la imagen de la disciplina
   *  como fondo (con un velo), igual que el botón «Saltar», en vez de un relleno
   *  de color sólido. Requiere `disciplinaBgImage`. */
  continueConImagen?: boolean;
  /** Si true, cada frase (tras un punto) se pinta como un bloque aparte con doble
   *  separación (salto de línea después de cada punto). Lo usa Cultura. */
  separarFrases?: boolean;
  /** Tamaño de la letra de lectura (se pasa tal cual a ComicViewer). Astrología
   *  lo baja un punto en su cómic de intro. */
  textSize?: React.ComponentProps<typeof ComicViewer>["textSize"];
  /** Si true, las flechas de navegación se pegan a los bordes del box en vez de
   *  a los del viewport (se pasa tal cual a ComicViewer). */
  flechasEnBox?: boolean;
  /** Si true, no se muestra el cómic hasta que la foto de fondo cargue del todo
   *  (loader a pantalla completa mientras). Se pasa tal cual a ComicViewer. */
  esperarFondo?: boolean;
  /** Color de la luz que rodea a la ilustración; sin él lleva un filo blanco
   *  (se pasa tal cual a ComicViewer). Cábala la usa para que el halo salga
   *  ámbar y no blanco. */
  luzFoto?: string;
  /** Entrada «mágica» de la foto y texto que espera a la foto (ver ComicViewer). */
  fotoMagica?: boolean;
  /** Solo flechas: sin la X ni Escape ni clic fuera para cerrar (se pasa a ComicViewer). */
  soloFlechas?: boolean;
  /** Botón grande con una flecha arriba a la derecha para pasar a la siguiente (se pasa a ComicViewer). */
  siguienteArriba?: boolean;
  /** Sin flechas de navegación (queda la X). Se pasa a ComicViewer. */
  sinFlechas?: boolean;
  /** La flecha de la izquierda de la primera viñeta lleva a otra página (se pasa a ComicViewer). */
  alAnterior?: () => void;
  /** Contenido extra bajo el texto de cada viñeta (p.ej. el botón «Leído» de la última). Se pasa tal cual a ComicViewer. */
  pageExtra?: (index: number, api: { goNext: () => void; isLast: boolean }) => React.ReactNode;
}

export function IntroComicModal({
  isOpen,
  vinetas,
  initialIndex,
  onClose,
  themeColor = astrologiaTxt,
  disciplinaBgImage,
  disciplinaBgColor,
  textShadow,
  textColor,
  loader,
  cerrarColor,
  continueLabel,
  continueBgImage,
  onContinue,
  continueLabelMovil,
  onComplete,
  onBack,
  soloFlechas,
  siguienteArriba,
  sinFlechas,
  alAnterior,
  mantenerSaltar,
  saltarTextColor,
  separarFrases,
  textSize,
  flechasEnBox,
  esperarFondo,
  luzFoto,
  fotoMagica,
  pageExtra,
}: IntroComicModalProps) {
  return (
    // motionPreset none + transform none: el fondo del ComicViewer va en
    // position:fixed, y un fixed dentro de un ancestro con transform (la
    // animación del ModalContent) se ancla al contenido en vez de al viewport
    // → en móvil la foto de fondo salía estirada sobre todo el alto del cómic
    // (mismo apaño que ElementoComicModal y compañía).
    <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="outside" motionPreset="none" closeOnEsc={!soloFlechas} closeOnOverlayClick={!soloFlechas}>
      <ModalOverlay bg="rgba(0,0,0,0.95)" sx={{ backdropFilter: "blur(24px)" }} />
      <ModalContent
        bg="transparent"
        border="none"
        borderRadius="0"
        boxShadow="none"
        m={0}
        fontFamily="'EB Garamond', serif"
        minH="100dvh"
        sx={{ transform: "none !important" }}
      >
        {/* key={isOpen}: al reabrir, el ComicViewer se remonta desde la 1ª viñeta. */}
        <ComicViewer
          key={`${String(isOpen)}-${initialIndex ?? 0}`}
          vinetas={vinetas}
          initialIndex={initialIndex}
          onClose={onClose}
          onComplete={onComplete}
          pageExtra={pageExtra}
          onBack={onBack}
          soloFlechas={soloFlechas}
          siguienteArriba={siguienteArriba}
          sinFlechas={sinFlechas}
          alAnterior={alAnterior}
          themeColor={themeColor}
          luzFoto={luzFoto}
          fotoMagica={fotoMagica}
          disciplinaBgImage={disciplinaBgImage}
          disciplinaBgColor={disciplinaBgColor}
          textShadow={textShadow}
          textColor={textColor}
          loader={loader}
          cerrarColor={cerrarColor}
          // Si este intro ya pinta su propio botón (p.ej. «Nutrición →») a la
          // izquierda de la X, ocultamos el «Saltar» genérico para no duplicar.
          // Con `mantenerSaltar` (Ayurveda) se conservan los dos, a juego.
          sinSaltar={!!(continueLabel && onContinue) && !mantenerSaltar}
          saltarTextColor={saltarTextColor}
          separarFrases={separarFrases}
          textSize={textSize}
          flechasEnBox={flechasEnBox}
          esperarFondo={esperarFondo}
        />

        {/* Botón de continuar (p.ej. "Astrología →"), fijo a la IZQUIERDA de la X
            del ComicViewer. Visible durante todo el cómic para saltar al contenido
            de la disciplina en cualquier momento. */}
        {continueLabel && onContinue && (() => {
          // Estilo ÚNICO del botón «continuar» (a la izquierda de la X), idéntico
          // en TODAS las disciplinas: borde + letra en el color de TEXTO de la
          // disciplina (Txt) y la imagen de la disciplina de fondo con velo para
          // que se lea. Sin rellenos sólidos ni glow de color.
          const bgImgSrc = continueBgImage ?? disciplinaBgImage ?? "/img/fondos/astrologia-marmol.webp";
          const txtColor = textColor ?? themeColor;
          const velo = disciplinaBgColor ? `${disciplinaBgColor}b3` : "rgba(0,0,0,0.5)";
          // Nutrición: la píldora es la misma superficie que la X (acuarela, borde, sin velo ni hover).
          if (disciplinaBgColor === nutricionBg) {
            return <BotonContinuarDisciplina onClick={onContinue} bg={nutricionBg} txt={nutricionTxt}>{continueLabel}</BotonContinuarDisciplina>;
          }
          return (
          <Box
            as="button"
            onClick={onContinue}
            position="fixed"
            top={{ base: 3, md: 5 }}
            right={{ base: "74px", md: "90px" }}
            zIndex={11}
            overflow="hidden"
            display="inline-flex"
            alignItems="center"
            gap={2}
            h={{ base: "42px", md: "48px" }}
            px={{ base: 4, md: 6 }}
            borderRadius="full"
            bg="transparent"
            color={txtColor}
            border={`2px solid ${txtColor}`}
            fontFamily="'EB Garamond', serif"
            fontWeight="700"
            fontSize={{ base: "xs", md: "sm" }}
            letterSpacing="0.04em"
            whiteSpace="nowrap"
            cursor="pointer"
            boxShadow="0 2px 12px rgba(0,0,0,0.45)"
            sx={{ backdropFilter: "blur(4px)" }}
            transition="all 0.2s"
            _hover={{ transform: "translateY(-1px)" }}
          >
            {/* Fondo: imagen de la disciplina + velo */}
            <Box as="img" src={bgImgSrc} alt="" loading="eager" position="absolute" inset="0"
                 w="100%" h="100%" style={{ objectFit: "cover", objectPosition: "center" }} pointerEvents="none" />
            <Box position="absolute" inset="0" bg={velo} />
            <Box as="span" position="relative" zIndex={1} display={continueLabelMovil ? "inline" : { base: "none", md: "inline" }}>{continueLabel}</Box>
            {/* Flecha larga (→) */}
            <FlechaBonita position="relative" zIndex={1} size={{ base: "30px", md: "24px" }} />
          </Box>
          );
        })()}
      </ModalContent>
    </Modal>
  );
}

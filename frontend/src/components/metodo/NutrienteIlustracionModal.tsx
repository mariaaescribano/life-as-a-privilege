import React from "react";
import { Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { ComicViewer, type Vineta } from "./ComicViewer";
import { AppleLoader } from "./AppleLoader";
import { disciplinaBgImg } from "../global/DisciplinaBgLayer";
import { nutricionBg, nutricionNom, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// Ilustración (cómic) de un grupo de nutrientes, a pantalla completa. Reutiliza
// EXACTAMENTE el mismo visor que las ilustraciones de Medicina China / Hinduismo
// (ComicViewer), con la foto de Nutrición (nutri.png) de fondo y los colores de
// la disciplina. En la página de detalle hace de INTRO: se abre solo al entrar,
// y lleva el botón de continuar arriba, a la IZQUIERDA de la X (el mismo sitio
// que en ComicPasoModal), con el nombre del grupo al que se entra.
// ─────────────────────────────────────────────────────────────────────────

const NUTRI_IMG = disciplinaBgImg(nutricionNom) ?? "/img/fondos/nutri.webp";

export function NutrienteIlustracionModal({
  isOpen,
  vinetas,
  onClose,
  leida = false,
  initialIndex = 0,
  continueLabel,
}: {
  isOpen: boolean;
  vinetas: Vineta[];
  onClose: () => void;
  /** La ilustración ya se había leído antes de abrirla → aviso «✓ Leída». */
  leida?: boolean;
  /** Viñeta por la que abrir. Lo usa «El hambre», donde cada uno de los cuatro
   *  boxes abre el visor por SU lectura y desde dentro se pasa a las demás. */
  initialIndex?: number;
  /** Si se pasa, pinta el botón de CONTINUAR arriba a la izquierda de la X
   *  (patrón ComicPasoModal): la pastilla con la foto de Nutrición de fondo, el
   *  nombre del destino y la flecha (en móvil, solo la flecha). Pulsa → onClose.
   *  Lo usa el cómic-intro del detalle de un grupo, con el nombre del grupo. */
  continueLabel?: React.ReactNode;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="outside" motionPreset="none">
      <ModalOverlay bg={nutricionBg} sx={{ backdropFilter: "blur(20px)" }} />
      <ModalContent
        bg="transparent"
        border="none"
        borderRadius="0"
        boxShadow="none"
        m={0}
        minH="100dvh"
        position="relative"
        fontFamily="'EB Garamond', serif"
        sx={{ transform: "none !important" }}
      >
        {isOpen && (
          <ComicViewer
            vinetas={vinetas}
            initialIndex={initialIndex}
            themeColor={nutricionTxt}
            textColor={nutricionTxt}
            textShadow="none"
            disciplinaBgImage={NUTRI_IMG}
            disciplinaBgColor={nutricionBg}
            loader={<AppleLoader />}
            cerrarColor={nutricionTxt}
            leida={leida ? () => true : undefined}
            onClose={onClose}
            onComplete={onClose}
          />
        )}

        {/* Botón de CONTINUAR, a la izquierda de la X: la misma superficie que la X (ver BotonContinuarDisciplina). */}
        {isOpen && continueLabel != null && (
          <BotonContinuarDisciplina onClick={onClose} bg={nutricionBg} txt={nutricionTxt}>{continueLabel}</BotonContinuarDisciplina>
        )}
      </ModalContent>
    </Modal>
  );
}

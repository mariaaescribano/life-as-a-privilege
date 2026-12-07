import React from "react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { useT } from "../../i18n";
import { Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import { AppleLoader } from "./AppleLoader";
import { NUTRICION_MICROBIOTA } from "./comicNutricionMicrobiota";
import { useComic } from "../../i18n/comics";
import { nutricionBg, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// Cómic de transición «La microbiota». Va ENTRE Los nutrientes y el apartado de
// la Microbiota: se abre al pulsar «Microbiota →» y termina navegando a
// /metodo/nutricion/microbiota. Mismo patrón que ComicCaloriasModal.
// ─────────────────────────────────────────────────────────────────────────
interface ComicMicrobiotaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export function ComicMicrobiotaModal({ isOpen, onClose, onContinue }: ComicMicrobiotaModalProps) {
  const t = useT();
  // Sus viñetas en el idioma activo.
  const vinetas = useComic("nutricion-microbiota", NUTRICION_MICROBIOTA);
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="outside">
      <ModalOverlay bg="rgba(0,0,0,0.95)" sx={{ backdropFilter: "blur(24px)" }} />
      <ModalContent bg="transparent" border="none" borderRadius="0" boxShadow="none" m={0}
                    fontFamily="'EB Garamond', serif" minH="100dvh">
        {/* key={isOpen}: al reabrir, el ComicViewer se remonta desde la 1ª viñeta. */}
        <ComicViewer
          key={String(isOpen)}
          vinetas={vinetas}
          onClose={onClose}
          onComplete={onContinue}
          themeColor={nutricionBg}
          textColor={nutricionTxt}
          textShadow="none"
          disciplinaBgImage="/img/fondos/nutri.webp"
          disciplinaBgColor={nutricionBg}
          loader={<AppleLoader />}
          cerrarColor={nutricionTxt}
        />

        {/* Botón «Ir a la microbiota →» fijo, a la IZQUIERDA de la X del ComicViewer. */}
        <BotonContinuarDisciplina onClick={onContinue} bg={nutricionBg} txt={nutricionTxt}>{t("metodo.irA", { destino: t("metodo.destino.microbiota") })}</BotonContinuarDisciplina>
      </ModalContent>
    </Modal>
  );
}

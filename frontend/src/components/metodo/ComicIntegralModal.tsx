import React from "react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { useT } from "../../i18n";
import { Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import { AppleLoader } from "./AppleLoader";
import { NUTRICION_INTEGRAL } from "./comicNutricionIntegral";
import { useComic } from "../../i18n/comics";
import { nutricionBg, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// Cómic de transición «Lo integral». Va ENTRE la página de El hambre y el plato
// de Harvard: se abre al pulsar «Crea tu plato →» y termina navegando a
// /metodo/nutricion/plato. Mismo patrón que ComicHambreModal.
// ─────────────────────────────────────────────────────────────────────────
interface ComicIntegralModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export function ComicIntegralModal({ isOpen, onClose, onContinue }: ComicIntegralModalProps) {
  const t = useT();
  // Sus viñetas en el idioma activo.
  const vinetas = useComic("nutricion-integral", NUTRICION_INTEGRAL);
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

        {/* Botón «Ir a Tu plato →» fijo, a la IZQUIERDA de la X del ComicViewer. */}
        <BotonContinuarDisciplina onClick={onContinue} bg={nutricionBg} txt={nutricionTxt}>{t("metodo.irA", { destino: t("metodo.destino.plato") })}</BotonContinuarDisciplina>
      </ModalContent>
    </Modal>
  );
}

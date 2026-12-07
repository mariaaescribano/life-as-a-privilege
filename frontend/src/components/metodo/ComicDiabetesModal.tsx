import React from "react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { useT } from "../../i18n";
import { Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import { AppleLoader } from "./AppleLoader";
import { NUTRICION_DIABETES } from "./comicNutricionDiabetes";
import { useComic } from "../../i18n/comics";
import { nutricionBg, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// Cómic de transición «La diabetes». Va ENTRE «Tus calorías y macros» y el test
// «¿Cómo va tu azúcar?»: se abre al pulsar «Test →» y termina navegando a
// /metodo/nutricion/prediabetes. Mismo patrón que ComicIntegralModal.
// ─────────────────────────────────────────────────────────────────────────
interface ComicDiabetesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export function ComicDiabetesModal({ isOpen, onClose, onContinue }: ComicDiabetesModalProps) {
  const t = useT();
  // Sus viñetas en el idioma activo.
  const vinetas = useComic("nutricion-diabetes", NUTRICION_DIABETES);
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

        {/* Botón «Ir al test →» fijo, a la IZQUIERDA de la X del ComicViewer. */}
        <BotonContinuarDisciplina onClick={onContinue} bg={nutricionBg} txt={nutricionTxt}>{t("metodo.irA", { destino: t("metodo.destino.test") })}</BotonContinuarDisciplina>
      </ModalContent>
    </Modal>
  );
}

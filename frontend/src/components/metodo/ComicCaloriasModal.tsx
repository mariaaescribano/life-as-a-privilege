import React from "react";
import { BotonContinuarDisciplina } from "./BotonContinuarDisciplina";
import { useT } from "../../i18n";
import { Modal, ModalContent, ModalOverlay } from "@chakra-ui/react";
import { ComicViewer } from "./ComicViewer";
import { AppleLoader } from "./AppleLoader";
import { NUTRICION_CALORIAS } from "./comicNutricionCalorias";
import { useComic } from "../../i18n/comics";
import { nutricionBg, nutricionTxt } from "../../GlobalVariables";

// ─────────────────────────────────────────────────────────────────────────
// Cómic de transición «Las calorías no existen». Va ENTRE la portada de
// Nutrición y la pantalla de los Macronutrientes: se abre al pulsar «Comenzar»
// y termina navegando a /metodo/nutricion/macronutrientes.
//
//   · onContinue → botón «Ir a los nutrientes →» de la última viñeta (o el tick
//                  final). El padre cierra y navega a los macronutrientes.
//   · onClose    → la X / Escape. El padre cierra, quedándose en la portada.
//
// Colores: acento claro (nutricionBg) para líneas/contador/botón y letra oscura
// (nutricionTxt) sobre el fondo claro. Sin sombra de texto (como el nutricómic).
// ─────────────────────────────────────────────────────────────────────────
interface ComicCaloriasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export function ComicCaloriasModal({ isOpen, onClose, onContinue }: ComicCaloriasModalProps) {
  const t = useT();
  // Sus viñetas en el idioma activo.
  const vinetas = useComic("nutricion-calorias", NUTRICION_CALORIAS);
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="outside">
      <ModalOverlay bg="rgba(0,0,0,0.95)" sx={{ backdropFilter: "blur(24px)" }} />
      <ModalContent
        bg="transparent"
        border="none"
        borderRadius="0"
        boxShadow="none"
        m={0}
        fontFamily="'EB Garamond', serif"
        minH="100dvh"
      >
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

        {/* Botón «Ir a los nutrientes →» fijo, a la IZQUIERDA de la X del
            ComicViewer. Visible durante todo el cómic para poder pasar en
            cualquier momento. */}
        <BotonContinuarDisciplina onClick={onContinue} bg={nutricionBg} txt={nutricionTxt}>{t("metodo.irA", { destino: t("metodo.destino.nutrientes") })}</BotonContinuarDisciplina>
      </ModalContent>
    </Modal>
  );
}

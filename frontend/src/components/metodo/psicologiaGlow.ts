// ─────────────────────────────────────────────────────────────────────────
// Glow ligero común al recorrido de psicología.
//
// Glow suave (sobre todo blanco) con un punto de azul como tinte, igual que en
// el resto del programa. Importa estos presets y úsalos en `boxShadow`. Mantén
// la coherencia: paneles grandes → glowPanel; cabeceras → glowHeader; botones →
// glowBtn / glowBtnHover.
// ─────────────────────────────────────────────────────────────────────────

import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";

export const AZUL = "#2f6fe0";

/** Panel/box de contenido. */
export const glowPanel = "none";
/** Panel más sutil (estados vacíos, secundarios). */
export const glowPanelSoft = "none";
/** Cabecera (MetodoStepHeader → prop boxShadow). */
export const glowHeader = "none";
/** Botón principal. */
export const glowBtn = "none";
/** Botón principal en hover. */
export const glowBtnHover = "none";
/** Borde fino azul para enmarcar el glow de un panel. */
export const azulBorde = `1px solid ${FONDO_PAGINA_TURQUESA}`;

/**
 * Barra de scroll de cualquier caja de acuarela (popups y paneles de
 * psicología): el CARRIL va TRANSPARENTE para que se siga viendo la foto de
 * fondo de punta a punta. Si solo se estilizan `::-webkit-scrollbar` y `-thumb`
 * (o se pone `scrollbar-width` sin `scrollbar-color`), el navegador pinta su
 * propio carril —negro en tema oscuro— y aparece una franja fea pegada al borde.
 * `color-scheme: light` evita además sus flechas oscuras.
 */
export const scrollAcuarela = (tinta: string) => ({
  scrollbarWidth: "thin" as const,
  scrollbarColor: `${tinta}55 transparent`,
  colorScheme: "light",
  // width + height: vale igual para la barra vertical y para la horizontal.
  "&::-webkit-scrollbar": { width: "8px", height: "8px", background: "transparent" },
  "&::-webkit-scrollbar-track": { background: "transparent" },
  "&::-webkit-scrollbar-corner": { background: "transparent" },
  "&::-webkit-scrollbar-thumb": { background: `${tinta}55`, borderRadius: "9999px" },
  "&::-webkit-scrollbar-thumb:hover": { background: `${tinta}88` },
});

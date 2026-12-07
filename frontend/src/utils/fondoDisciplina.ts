// La acuarela de cada disciplina, reconocida por su color `<disc>Bg`. La usan
// los sellos redondos (tick de «leído», X de cerrar) para llevar de fondo la
// imagen de SU disciplina y no un color plano.
import {
  astrologiaBg, astrologiaTxt, ayurvedaBg, ayurvedaTxt, cabalaBg, cabalaTxt, culturaBg, culturaTxt,
  fisiologiaBg, fisiologiaTxt, neuropsicologiaBg, neuropsicologiaTxt, nutricionBg, nutricionTxt, tcmBg, tcmTxt,
} from "../GlobalVariables";

const FONDO_POR_BG: Record<string, string> = {
  [fisiologiaBg]: "/img/fondos/fisio.webp",
  [nutricionBg]: "/img/fondos/nutri.webp",
};

/** Como `FONDO_POR_BG` pero con TODAS las disciplinas: lo usa la X de cerrar de los cómics inmersivos. */
const FONDO_CIERRE_POR_BG: Record<string, string> = {
  ...FONDO_POR_BG,
  [astrologiaBg]: "/img/fondos/astrologia-marmol.webp",
  [neuropsicologiaBg]: "/img/fondos/psciologia.webp",
  [tcmBg]: "/img/fondos/tcm.webp",
  [ayurvedaBg]: "/img/fondos/hinduismo.webp",
  [cabalaBg]: "/img/fondos/cabala.webp",
  [culturaBg]: "/img/fondos/cultura.webp",
};

/** Ruta de la acuarela de la disciplina cuyo `Bg` es este color (o undefined). */
export function fondoDeDisciplina(bg?: string): string | undefined {
  return bg ? FONDO_POR_BG[bg] : undefined;
}

const TXT_POR_BG: Record<string, string> = {
  [fisiologiaBg]: fisiologiaTxt,
  [nutricionBg]: nutricionTxt,
};

const TXT_CIERRE_POR_BG: Record<string, string> = {
  ...TXT_POR_BG,
  [astrologiaBg]: astrologiaTxt,
  [neuropsicologiaBg]: neuropsicologiaTxt,
  [tcmBg]: tcmTxt,
  [ayurvedaBg]: ayurvedaTxt,
  [cabalaBg]: cabalaTxt,
  [culturaBg]: culturaTxt,
};

/** El `<disc>Txt` de la disciplina cuyo `Bg` es este color (o undefined). */
export function txtDeDisciplina(bg?: string): string | undefined {
  return bg ? TXT_POR_BG[bg] : undefined;
}

/** La acuarela (o mármol) de cualquier disciplina, para la X de cerrar de los cómics. */
export function fondoDeCierre(bg?: string): string | undefined {
  return bg ? FONDO_CIERRE_POR_BG[bg] : undefined;
}

/** El `<disc>Txt` de cualquier disciplina, para la X de cerrar de los cómics. */
export function txtDeCierre(bg?: string): string | undefined {
  return bg ? TXT_CIERRE_POR_BG[bg] : undefined;
}

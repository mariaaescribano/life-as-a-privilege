/**
 * Las fotos de «El conocimiento que tendrás disponible» (/asesoria, bajo el botón de reservar). Una lista por
 * disciplina, con la clave de `presentacionDisciplinas` (astrologia, psicologia, fisiologia, nutricion, ayurveda,
 * medicinachina, cultura, cabala). Cada foto: la ruta (en `public/img/plataforma/<disciplina>/`) y un texto
 * alternativo. La primera de cada lista es la que sale grande al elegir esa disciplina; las demás, en miniatura
 * a la derecha. Una disciplina sin fotos sale con su fondo y su icono hasta que se añadan.
 */
export type FotoPlataforma = { src: string; alt: string };

export const FOTOS_PLATAFORMA: Record<string, FotoPlataforma[]> = {
  // La carta astral de la propia persona.
  astrologia: [{ src: "/img/astrologia/cartastralej.webp", alt: "Carta astral" }],
  psicologia: [],
  fisiologia: [],
  nutricion: [],
  ayurveda: [],
  medicinachina: [],
  cultura: [],
  cabala: [],
};

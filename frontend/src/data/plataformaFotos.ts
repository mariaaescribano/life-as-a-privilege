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
  // Psicoeducación: capturas de su recorrido (el camino, los cómics, los ejercicios, la rueda de las emociones, los cursos).
  psicologia: [
    { src: "/img/plataforma/psicoeducacion/01.webp", alt: "Psicoeducación 1" },
    { src: "/img/plataforma/psicoeducacion/02.webp", alt: "Psicoeducación 2" },
    { src: "/img/plataforma/psicoeducacion/03.webp", alt: "Psicoeducación 3" },
    { src: "/img/plataforma/psicoeducacion/04.webp", alt: "Psicoeducación 4" },
    { src: "/img/plataforma/psicoeducacion/05.webp", alt: "Psicoeducación 5" },
    { src: "/img/plataforma/psicoeducacion/06.webp", alt: "Psicoeducación 6" },
    { src: "/img/plataforma/psicoeducacion/07.webp", alt: "Psicoeducación 7" },
    { src: "/img/plataforma/psicoeducacion/08.webp", alt: "Psicoeducación 8" },
    { src: "/img/plataforma/psicoeducacion/09.webp", alt: "Psicoeducación 9" },
    { src: "/img/plataforma/psicoeducacion/10.webp", alt: "Psicoeducación 10" },
    { src: "/img/plataforma/psicoeducacion/11.webp", alt: "Psicoeducación 11" },
    { src: "/img/plataforma/psicoeducacion/12.webp", alt: "Psicoeducación 12" },
    { src: "/img/plataforma/psicoeducacion/13.webp", alt: "Psicoeducación 13" },
    { src: "/img/plataforma/psicoeducacion/14.webp", alt: "Psicoeducación 14" },
    { src: "/img/plataforma/psicoeducacion/15.webp", alt: "Psicoeducación 15" },
    { src: "/img/plataforma/psicoeducacion/16.webp", alt: "Psicoeducación 16" },
    { src: "/img/plataforma/psicoeducacion/17.webp", alt: "Psicoeducación 17" },
    { src: "/img/plataforma/psicoeducacion/18.webp", alt: "Psicoeducación 18" },
  ],
  fisiologia: [],
  nutricion: [],
  ayurveda: [],
  medicinachina: [],
  cultura: [],
  cabala: [],
};

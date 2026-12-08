/**
 * Las fotos de «El conocimiento que tendrás disponible» (/asesoria, bajo el botón de reservar). Una lista por
 * disciplina, con la clave de `presentacionDisciplinas` (astrologia, psicologia, fisiologia, nutricion, ayurveda,
 * medicinachina, cultura, cabala). Cada foto: la ruta (en `public/img/plataforma/<disciplina>/`) y un texto
 * alternativo. La primera de cada lista es la que sale grande al elegir esa disciplina; las demás, en miniatura
 * a la derecha. Una disciplina sin fotos sale con su fondo y su icono hasta que se añadan.
 */
import { CAMINO_LECTURA } from "./astrologiaCamino";

export type FotoPlataforma = { src: string; alt: string };

export const FOTOS_PLATAFORMA: Record<string, FotoPlataforma[]> = {
  // Las mismas que «El camino de tu lectura» de /disciplina/astrologia: salen de esa lista, no se copian.
  astrologia: CAMINO_LECTURA.map((p) => ({ src: p.foto, alt: p.frase.es })),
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
  // Alimentación: capturas de su recorrido (el camino, los cómics, los nutrientes, la microbiota, el plato, las calorías, los mitos y los alimentos).
  nutricion: [
    { src: "/img/plataforma/alimentacion/01.webp", alt: "Alimentación 1" },
    { src: "/img/plataforma/alimentacion/02.webp", alt: "Alimentación 2" },
    { src: "/img/plataforma/alimentacion/03.webp", alt: "Alimentación 3" },
    { src: "/img/plataforma/alimentacion/04.webp", alt: "Alimentación 4" },
    { src: "/img/plataforma/alimentacion/05.webp", alt: "Alimentación 5" },
    { src: "/img/plataforma/alimentacion/06.webp", alt: "Alimentación 6" },
    { src: "/img/plataforma/alimentacion/07.webp", alt: "Alimentación 7" },
    { src: "/img/plataforma/alimentacion/08.webp", alt: "Alimentación 8" },
    { src: "/img/plataforma/alimentacion/09.webp", alt: "Alimentación 9" },
    { src: "/img/plataforma/alimentacion/10.webp", alt: "Alimentación 10" },
    { src: "/img/plataforma/alimentacion/11.webp", alt: "Alimentación 11" },
    { src: "/img/plataforma/alimentacion/12.webp", alt: "Alimentación 12" },
    { src: "/img/plataforma/alimentacion/13.webp", alt: "Alimentación 13" },
    { src: "/img/plataforma/alimentacion/14.webp", alt: "Alimentación 14" },
    { src: "/img/plataforma/alimentacion/15.webp", alt: "Alimentación 15" },
    { src: "/img/plataforma/alimentacion/16.webp", alt: "Alimentación 16" },
    { src: "/img/plataforma/alimentacion/17.webp", alt: "Alimentación 17" },
    { src: "/img/plataforma/alimentacion/18.webp", alt: "Alimentación 18" },
    { src: "/img/plataforma/alimentacion/19.webp", alt: "Alimentación 19" },
    { src: "/img/plataforma/alimentacion/20.webp", alt: "Alimentación 20" },
    { src: "/img/plataforma/alimentacion/21.webp", alt: "Alimentación 21" },
    { src: "/img/plataforma/alimentacion/22.webp", alt: "Alimentación 22" },
  ],
  ayurveda: [],
  // Tradición Oriental: capturas de su recorrido (el camino, los cómics, los Cinco Elementos, los ciclos, la lengua, el Taoísmo, la cocina, el Qigong, los cursos y los apuntes).
  medicinachina: [
    { src: "/img/plataforma/tradicion-oriental/01.webp", alt: "Tradición Oriental 1" },
    { src: "/img/plataforma/tradicion-oriental/02.webp", alt: "Tradición Oriental 2" },
    { src: "/img/plataforma/tradicion-oriental/03.webp", alt: "Tradición Oriental 3" },
    { src: "/img/plataforma/tradicion-oriental/04.webp", alt: "Tradición Oriental 4" },
    { src: "/img/plataforma/tradicion-oriental/05.webp", alt: "Tradición Oriental 5" },
    { src: "/img/plataforma/tradicion-oriental/06.webp", alt: "Tradición Oriental 6" },
    { src: "/img/plataforma/tradicion-oriental/07.webp", alt: "Tradición Oriental 7" },
    { src: "/img/plataforma/tradicion-oriental/08.webp", alt: "Tradición Oriental 8" },
    { src: "/img/plataforma/tradicion-oriental/09.webp", alt: "Tradición Oriental 9" },
    { src: "/img/plataforma/tradicion-oriental/10.webp", alt: "Tradición Oriental 10" },
    { src: "/img/plataforma/tradicion-oriental/11.webp", alt: "Tradición Oriental 11" },
    { src: "/img/plataforma/tradicion-oriental/12.webp", alt: "Tradición Oriental 12" },
    { src: "/img/plataforma/tradicion-oriental/13.webp", alt: "Tradición Oriental 13" },
    { src: "/img/plataforma/tradicion-oriental/14.webp", alt: "Tradición Oriental 14" },
  ],
  // Cultura: capturas de su recorrido (el camino, las Historias, las líneas del tiempo con sus eras y momentos, y el cómic).
  cultura: [
    { src: "/img/plataforma/cultura/01.webp", alt: "Cultura 1" },
    { src: "/img/plataforma/cultura/02.webp", alt: "Cultura 2" },
    { src: "/img/plataforma/cultura/03.webp", alt: "Cultura 3" },
    { src: "/img/plataforma/cultura/04.webp", alt: "Cultura 4" },
    { src: "/img/plataforma/cultura/05.webp", alt: "Cultura 5" },
    { src: "/img/plataforma/cultura/06.webp", alt: "Cultura 6" },
    { src: "/img/plataforma/cultura/07.webp", alt: "Cultura 7" },
    { src: "/img/plataforma/cultura/08.webp", alt: "Cultura 8" },
    { src: "/img/plataforma/cultura/09.webp", alt: "Cultura 9" },
    { src: "/img/plataforma/cultura/10.webp", alt: "Cultura 10" },
    { src: "/img/plataforma/cultura/11.webp", alt: "Cultura 11" },
    { src: "/img/plataforma/cultura/12.webp", alt: "Cultura 12" },
    { src: "/img/plataforma/cultura/13.webp", alt: "Cultura 13" },
    { src: "/img/plataforma/cultura/14.webp", alt: "Cultura 14" },
  ],
  // Cábala: capturas de su recorrido (el camino, los cómics, el Árbol de la Vida, las sefirot y los senderos).
  cabala: [
    { src: "/img/plataforma/cabala/01.webp", alt: "Cábala 1" },
    { src: "/img/plataforma/cabala/02.webp", alt: "Cábala 2" },
    { src: "/img/plataforma/cabala/03.webp", alt: "Cábala 3" },
    { src: "/img/plataforma/cabala/04.webp", alt: "Cábala 4" },
    { src: "/img/plataforma/cabala/05.webp", alt: "Cábala 5" },
    { src: "/img/plataforma/cabala/06.webp", alt: "Cábala 6" },
    { src: "/img/plataforma/cabala/07.webp", alt: "Cábala 7" },
    { src: "/img/plataforma/cabala/08.webp", alt: "Cábala 8" },
    { src: "/img/plataforma/cabala/09.webp", alt: "Cábala 9" },
    { src: "/img/plataforma/cabala/10.webp", alt: "Cábala 10" },
    { src: "/img/plataforma/cabala/11.webp", alt: "Cábala 11" },
    { src: "/img/plataforma/cabala/12.webp", alt: "Cábala 12" },
    { src: "/img/plataforma/cabala/13.webp", alt: "Cábala 13" },
  ],
};

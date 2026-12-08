import { traducir } from "../../i18n";
// ─────────────────────────────────────────────────────────────────────────
// ÍNDICE DEL RECORRIDO · AYURVEDA
//
// El recorrido tiene DOS niveles, y el Índice los enseña como dos secciones:
//
//   1. EL MAPA (neutral) · Ayurveda → Test → Resultado → Doṣhas → Prāṇāyāma →
//      Los chakras → Cursos. No depende de ningún doṣha concreto: son las
//      páginas comunes. Prāṇāyāma, los chakras y Cursos viven en una ruta con
//      doṣha por herencia, pero ya no pertenecen al submapa: se llega a ellos
//      desde las tarjetas.
//
//   2. EL SUBMAPA DE UN DOṢHA · Naturaleza → … → Tu mapa. Solo tiene sentido
//      dentro de un doṣha concreto: fuera de él, el Índice lo enseña bloqueado.
//
// Alimenta el botón «Índice» reutilizado de psicología (IndiceRecorrido /
// IndiceAyurveda). Las rutas reciben el doṣha (vata/pitta/kapha).
// ─────────────────────────────────────────────────────────────────────────
import type { PasoRecorrido } from "./psicologiaRecorrido";

/** Nivel 1 · las páginas comunes, las mismas sea cual sea tu doṣha. */
export const ayurvedaMapa = (): PasoRecorrido[] => [
  { n: 1, titulo: traducir("disciplina.ayurveda"),           ruta: () => "/metodo/ayurveda" },
  { n: 2, titulo: traducir("metodo.ayur.paso.test"),         ruta: () => "/metodo/ayurveda/test" },
  { n: 3, titulo: traducir("metodo.ayur.paso.resultado"),    ruta: () => "/metodo/ayurveda/resultado" },
  { n: 4, titulo: traducir("metodo.ayur.paso.doshas"),       ruta: () => "/metodo/ayurveda/tarjetas" },
  { n: 5, titulo: traducir("metodo.ayur.paso.pranayama"),    ruta: (d) => `/metodo/ayurveda/dosha/${d}/pranayama` },
  { n: 6, titulo: traducir("metodo.ayur.paso.chakras"),      ruta: (d) => `/metodo/ayurveda/dosha/${d}/chakras` },
  { n: 7, titulo: traducir("metodo.nutri.paso.cursos"),      ruta: (d) => `/metodo/ayurveda/dosha/${d}/cursos` },
];

/** Nivel 2 · el submapa de UN doṣha. Fuera de un doṣha no es pulsable. */
export const ayurvedaDoshaIndice = (): PasoRecorrido[] => [
  { n: 1, titulo: traducir("metodo.ayur.paso.naturaleza"),   ruta: (d) => `/metodo/ayurveda/dosha/${d}` },
  { n: 2, titulo: traducir("metodo.ayur.paso.descubrete"),   ruta: (d) => `/metodo/ayurveda/dosha/${d}/comenzar` },
  { n: 3, titulo: traducir("metodo.ayur.paso.cuerpo"),       ruta: (d) => `/metodo/ayurveda/dosha/${d}/cuerpo` },
  { n: 4, titulo: traducir("metodo.ayur.paso.equilibrio"),   ruta: (d) => `/metodo/ayurveda/dosha/${d}/desequilibrio` },
  { n: 5, titulo: traducir("metodo.ayur.paso.alimentacion"), ruta: (d) => `/metodo/ayurveda/dosha/${d}/cuidarte` },
  { n: 6, titulo: traducir("metodo.ayur.paso.estilo"),       ruta: (d) => `/metodo/ayurveda/dosha/${d}/estilo` },
  { n: 7, titulo: traducir("metodo.ayur.paso.tuDia"),        ruta: (d) => `/metodo/ayurveda/dosha/${d}/dia` },
  { n: 8, titulo: traducir("metodo.ayur.paso.tuMapa"),       ruta: (d) => `/metodo/ayurveda/dosha/${d}/recorrido` },
];

export const AYURVEDA_DOSHA_TOTAL = ayurvedaDoshaIndice().length;

// ─────────────────────────────────────────────────────────────────────────
// ALCANZABILIDAD · «hasta dónde puede llegar» el usuario dentro del submapa de
// un dosha. Antes replicaba el gate `!guardado` de cada página; desde dic-2026 ya no hay
// requisitos y todo el submapa es alcanzable.
//
// ⚠️ Si vuelves a poner un gate en el botón «siguiente» de una página, ponlo también aquí.
// ─────────────────────────────────────────────────────────────────────────
type AyurvedaData = Record<string, any>;

/** Gate para avanzar MÁS ALLÁ del paso `n` (1-based) del submapa del dosha. */
export function puedeAvanzarAyurveda(_data: AyurvedaData, _dosha: string, _n: number): boolean {
  // (dic-2026) El camino de cada doṣha se abre cuando la persona quiera: ningún paso pide haber
  // rellenado ni guardado nada. Se conserva la función para no tocar a quien la llama.
  return true;
}

/** Paso máximo ALCANZABLE (1-based) del submapa de un dosha. */
export function pasoAlcanzableAyurveda(data: AyurvedaData, dosha: string): number {
  let n = 1;
  while (n < AYURVEDA_DOSHA_TOTAL && puedeAvanzarAyurveda(data, dosha, n)) n++;
  return n;
}

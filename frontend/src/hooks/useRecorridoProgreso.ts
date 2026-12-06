import { PASO_ABIERTO } from "./usePasoMax";

/**
 * TODO ABIERTO (dic-2026): el Índice ya no bloquea ningún paso. Antes devolvía el paso máximo desbloqueado de la BD
 * (`recorrido_progreso`) y una función para subirlo; ahora todo está abierto siempre. Se conserva la firma para no
 * tocar a quien lo usa. Ver usePasoMax.
 */
export function useRecorridoProgreso(_disciplina: string | null | undefined) {
  return { pasoMax: PASO_ABIERTO, cargado: true, avanzar: (_paso: number): void => {} };
}

import { useCallback } from "react";

/**
 * TODO ABIERTO (dic-2026): ya no hay techo de pasos. La persona que entra tiene todo el recorrido abierto, siempre,
 * y se mete donde y cuando quiera; el camino de cada disciplina (/camino/<slug>) solo MIDE por dónde va.
 *
 * Se conserva la firma de siempre para no tocar a quien lo usa (astrología, cábala, el camino…): `pasoMax` es un
 * número tan alto que nada queda por encima, `cargado` es siempre true (nada que esperar) y no hay `fijar`
 * (María ya no abre pasos). El techo antiguo (tabla `recorrido_progreso`, filas sin prefijo `camino-`) ya no se lee.
 */
export const PASO_ABIERTO = 9999;

export function usePasoMax(_disciplina: string | null, _userId?: string | null) {
  const recargar = useCallback(async (): Promise<void> => {}, []);
  return { pasoMax: PASO_ABIERTO, cargado: true, recargar, fijar: undefined as ((paso: number) => Promise<void>) | undefined };
}

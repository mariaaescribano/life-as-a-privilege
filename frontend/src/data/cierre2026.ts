// ─────────────────────────────────────────────────────────────────────────────
// CUESTIONARIO «¿CÓMO ESTÁS DE VERDAD?» (/cierre-2026) — la lista de preguntas.
//
// Aquí solo va la ESTRUCTURA: de qué bloque es cada pregunta y cuántas opciones tiene. Los textos están
// en i18n/textos/{es,en}/cierre.ts con la clave:
//     cierre.bloque.<n>           el nombre del bloque («Cómo te sientes»)
//     cierre.p.<id>.q             la pregunta
//     cierre.p.<id>.o.<opcion>    cada opción
//
// Lo que se guarda por pregunta es SIEMPRE el id de la opción ("a", "b"…), no el texto traducido, así
// las respuestas son comparables entre idiomas. Todas son de elegir UNA opción y ninguna es obligatoria.
// Para añadir, quitar o reordenar preguntas basta tocar esta lista y los textos.
// ─────────────────────────────────────────────────────────────────────────────

export interface PreguntaCierre {
  id: string;
  /** Número de bloque (1–5): el nombre sale de `cierre.bloque.<n>`. */
  bloque: number;
  opciones: readonly string[];
}

export type RespuestasCierre = Record<string, string | string[]>;

const A_D = ["a", "b", "c", "d"] as const;
const A_E = ["a", "b", "c", "d", "e"] as const;

export const PREGUNTAS_CIERRE: readonly PreguntaCierre[] = [
  { id: "q1", bloque: 1, opciones: A_E },
  { id: "q2", bloque: 1, opciones: A_D },
  { id: "q3", bloque: 2, opciones: A_D },
  { id: "q4", bloque: 2, opciones: A_D },
  { id: "q5", bloque: 3, opciones: A_D },
  { id: "q6", bloque: 3, opciones: A_D },
  { id: "q7", bloque: 4, opciones: A_D },
  { id: "q8", bloque: 5, opciones: A_D },
  { id: "q9", bloque: 5, opciones: A_D },
  { id: "q10", bloque: 5, opciones: A_E },
];

/** Cuántos bloques hay (para el PDF, que resume la respuesta de cada uno). */
export const BLOQUES_CIERRE = [1, 2, 3, 4, 5] as const;

/** Tope de caracteres del contacto opcional (el servidor corta en 300). */
export const MAX_CONTACTO_CIERRE = 300;

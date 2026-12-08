import { useLocation } from "react-router-dom";

/** Ruta especial de la caja «Astrología» del /home: EMPEZAR → Historia → Explicaciones → Cursos. */
export const RUTA_CURSOS_ASTRO = "ruta=cursos";
export const CAMINO_ASTRO_CURSOS = "/camino/astrologia-cursos";

/** ¿Se está andando esa ruta especial? (va en la dirección: `?ruta=cursos`). */
export function useRutaCursosAstro(): boolean {
  return new URLSearchParams(useLocation().search).get("ruta") === "cursos";
}

/** La misma dirección con la marca de la ruta, si se está andando. */
export const conRuta = (ruta: string, activa: boolean): string => (activa ? `${ruta}?${RUTA_CURSOS_ASTRO}` : ruta);

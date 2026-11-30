import { createContext, useContext } from "react";

/**
 * «Cuerpo humano» en /disciplina/fisiologia lleva el MÁRMOL rosa suave en todo lo que se abre desde esa página
 * (tarjetas, popup de «Mis células», popups de sistema y de Profundiza, fichas). En el curso de Fisiología, que
 * comparte esos mismos componentes, se queda la foto de siempre: por eso esto es un interruptor que solo activa
 * DisciplinaPortada (`<FisioMarmolProvider value>`); sin él, `useFisioMarmol()` es false y nada cambia.
 */
export const MARMOL_FISIO = "/img/fondos/fisio-marmol-rosa-suave.webp";

const FisioMarmolContext = createContext(false);
export const FisioMarmolProvider = FisioMarmolContext.Provider;
export const useFisioMarmol = (): boolean => useContext(FisioMarmolContext);

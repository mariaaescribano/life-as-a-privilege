// ──────────────────────────────────────────────────────────────────────────
// EL ÍNDICE de un curso: lo que se ve antes de entrar al cómic inicial.
//
// Una sola columna, serena: cada página es una línea con su número, su título
// y, a la derecha, su estado (candado si aún está cerrada, tick si ya la has
// visto). Sin fotos, sin cajas, sin flechas ni halos: letra chocolate sobre el
// fondo de la página y una raya finísima entre línea y línea. Arriba, la
// casilla EMPEZAR; la barra de avance la pone la página que lo contiene.
//
// Mismos datos y mismas reglas que el camino de cajitas (CaminoVista): quien lo
// usa (CaminoDisciplina) le da los pasos con su candado puesto, y María, desde
// el camino de una persona, puede abrir pasos con «Abrir hasta aquí».
// ──────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FONDO_PAGINA_BEIGE, FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import { Reveal } from "../global/Reveal";
import { useT } from "../../i18n";
import type { ControlAdmin, PasoCamino, SeccionCamino } from "./CaminoVista";

interface Props {
  /** Pone delante la casilla EMPEZAR, que lleva a esta ruta. */
  conInicio?: string;
  secciones: SeccionCamino[];
  /** María entra a cualquier página, esté cerrada o no. */
  entraAunCerrado?: boolean;
  admin?: ControlAdmin | null;
  onIr: (ruta: string) => void;
  // Se aceptan (y se ignoran) para ser intercambiable con CaminoVista.
  nom?: string;
  bg?: string;
  txt?: string;
}

const TINTA = FONDO_PAGINA_TURQUESA;
const RAYA = `${TINTA}2e`;

const Candado = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TINTA} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
);

const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TINTA} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const foco = { outline: `2px solid ${TINTA}`, outlineOffset: "3px" };

function Fila({ paso, actual, entraAunCerrado, admin, seccion, onIr, retraso }: {
  paso: PasoCamino; actual: boolean; entraAunCerrado: boolean; admin: ControlAdmin | null;
  seccion: number; onIr: (ruta: string) => void; retraso: number;
}) {
  const [abriendo, setAbriendo] = useState(false);
  const cerrado = paso.bloqueado;
  const pulsable = !cerrado || entraAunCerrado;
  const puedeAbrir = !!admin && cerrado && admin.aplicaA(paso.n, seccion);

  const abrirHasta = async () => {
    if (!admin || abriendo) return;
    setAbriendo(true);
    try { await admin.fijar(paso.n); } catch { /* el aviso lo da quien usa la vista */ } finally { setAbriendo(false); }
  };

  return (
    <Reveal inView direction="up" distance={12} duration={0.55} delay={retraso} w="100%">
      <Box borderBottom={`1px solid ${RAYA}`}>
        <Box
          as="button"
          type="button"
          role="group"
          onClick={pulsable ? () => onIr(paso.ruta) : undefined}
          aria-disabled={!pulsable}
          aria-label={`${paso.n}. ${paso.titulo}`}
          display="flex"
          alignItems="center"
          gap={{ base: 4, md: 6 }}
          w="100%"
          py={{ base: 4, md: 5 }}
          px={{ base: 1, md: 2 }}
          textAlign="left"
          cursor={pulsable ? "pointer" : "not-allowed"}
          opacity={cerrado ? 0.5 : 1}
          _focusVisible={foco}
        >
          {/* El número: fino y grande; el de la página en la que vas, en un sello macizo. */}
          <Flex
            align="center" justify="center" flexShrink={0}
            w="40px" h="40px" borderRadius="full"
            bg={actual ? TINTA : "transparent"}
            border={actual ? "none" : `1px solid ${TINTA}55`}
            color={actual ? FONDO_PAGINA_BEIGE : TINTA}
            fontSize="lg" fontWeight={actual ? "700" : "500"} lineHeight="1"
            transition="border-color 0.3s ease"
            _groupHover={pulsable && !actual ? { borderColor: TINTA } : undefined}
          >
            {paso.n}
          </Flex>
          <Text
            flex="1" minW={0} color={TINTA}
            fontSize={{ base: "lg", md: "xl" }} fontWeight={actual ? "700" : "600"} lineHeight="1.3" letterSpacing="0.01em"
            transition="transform 0.35s cubic-bezier(0.22,1,0.36,1)"
            _groupHover={pulsable ? { transform: "translateX(6px)" } : undefined}
          >
            {paso.titulo}
          </Text>
          <Flex flexShrink={0} w="20px" justify="center">
            {cerrado ? <Candado /> : paso.visto ? <Tick /> : null}
          </Flex>
        </Box>
        {puedeAbrir && (
          <Flex justify="flex-end" pb={3}>
            <Box
              as="button" type="button" onClick={abrirHasta}
              px={4} py="4px" borderRadius="full" border={`1px solid ${TINTA}`} bg="transparent" color={TINTA}
              fontSize="sm" fontWeight="600" letterSpacing="0.04em"
              cursor={abriendo ? "wait" : "pointer"} opacity={abriendo ? 0.6 : 1}
              transition="background 0.2s ease" _hover={{ bg: `${TINTA}14` }} _focusVisible={foco}
            >
              {abriendo ? "Abriendo…" : "Abrir hasta aquí"}
            </Box>
          </Flex>
        )}
      </Box>
    </Reveal>
  );
}

export function CaminoIndice({ secciones, conInicio, entraAunCerrado = false, admin, onIr }: Props) {
  const t = useT();
  // El paso «actual» de cada tramo: el último abierto antes del primer candado.
  const actualDe = (pasos: PasoCamino[]): number | null => {
    const abiertos = pasos.filter((p) => !p.bloqueado);
    if (abiertos.length === 0 || abiertos.length === pasos.length) return null;
    return abiertos[abiertos.length - 1].n;
  };

  return (
    <Flex direction="column" align="center" w="100%" maxW="640px" mx="auto">
      {conInicio && (
        <Reveal direction="up" distance={12} duration={0.55} mb={{ base: 7, md: 9 }}>
          <Box
            as="button" type="button" onClick={() => onIr(conInicio)}
            display="inline-flex" alignItems="center" gap={3}
            px={{ base: 7, md: 9 }} py={{ base: 2.5, md: 3 }}
            borderRadius="full" border={`1.5px solid ${TINTA}`} bg="transparent" color={TINTA}
            fontSize={{ base: "lg", md: "xl" }} fontWeight="700" letterSpacing="0.14em"
            cursor="pointer" transition="background 0.25s ease"
            _hover={{ bg: `${TINTA}12` }} _focusVisible={foco}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill={TINTA} aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
            {t("metodo.camino.empezar")}
          </Box>
        </Reveal>
      )}

      {secciones.map((sec, si) => {
        const actual = actualDe(sec.pasos);
        return (
          <Flex key={si} direction="column" w="100%" mt={si > 0 ? { base: 8, md: 10 } : 0}>
            {sec.titulo && (
              <Reveal inView direction="up" distance={10} w="100%" mb={{ base: 2, md: 3 }}>
                <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontWeight="700" letterSpacing="0.16em" textTransform="uppercase"
                      textAlign="center" pb={3} borderBottom={`1px solid ${TINTA}`}>
                  {sec.titulo}
                </Text>
              </Reveal>
            )}
            <Flex direction="column" w="100%" borderTop={sec.titulo ? "none" : `1px solid ${RAYA}`}>
              {sec.pasos.map((p, i) => (
                <Fila
                  key={p.n} paso={p} actual={p.n === actual} entraAunCerrado={entraAunCerrado}
                  admin={admin ?? null} seccion={si} onIr={onIr} retraso={Math.min(i, 8) * 0.05}
                />
              ))}
            </Flex>
          </Flex>
        );
      })}
    </Flex>
  );
}

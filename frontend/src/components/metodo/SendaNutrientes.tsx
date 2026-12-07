// ─────────────────────────────────────────────────────────────────────────
// SendaNutrientes — la rejilla de grupos de nutrientes. (dic-2026) Ya NO es un camino:
// todo está abierto siempre, sin números, sin vía, sin candados y sin ticks; la persona
// entra al grupo que quiera cuando quiera y no se guarda por dónde va.
// ─────────────────────────────────────────────────────────────────────────
import React from "react";
import { Box, Flex, useBreakpointValue } from "@chakra-ui/react";
import { Reveal } from "../global/Reveal";
import { TarjetaNutri } from "./TarjetaNutri";
import type { Nutriente } from "../../hardCoded/espacio/NutrientesNutricion";

export function SendaNutrientes({ pasos, onAbrir }: { pasos: Nutriente[]; onAbrir: (n: Nutriente) => void }) {
  // Cuántas tarjetas caben en una fila (la última, si queda a medias, no se estira).
  const porFila = useBreakpointValue({ base: 2, md: 3 }) ?? 2;
  const filas: Nutriente[][] = [];
  for (let i = 0; i < pasos.length; i += porFila) filas.push(pasos.slice(i, i + porFila));
  const gap = { base: 4, md: 6 };

  return (
    <Flex direction="column" w="100%" gap={gap}>
      {filas.map((fila, r) => (
        <Flex key={r} w="100%" gap={gap} alignItems="stretch">
          {fila.map((p, c) => (
            // Cada Reveal anima AL MONTAR (nada de inView): así ninguna tarjeta se queda a opacidad 0.
            <Reveal key={p.key} direction="up" distance={22} scaleFrom={0.96} duration={0.55}
                    delay={(r * porFila + c) * 0.07} flex="1" minW={0} display="flex" flexDirection="column">
              <Box position="relative" w="100%" flex="1" display="flex">
                <TarjetaNutri titulo={p.label} foto={p.img} onClick={() => onAbrir(p)} />
              </Box>
            </Reveal>
          ))}
          {Array.from({ length: porFila - fila.length }).map((_, k) => (
            <Box key={`hueco-${k}`} flex="1" minW={0} />
          ))}
        </Flex>
      ))}
    </Flex>
  );
}

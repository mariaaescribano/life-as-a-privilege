import React from "react";
import { Box } from "@chakra-ui/react";
import { Reveal } from "../global/Reveal";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import { focoBlanco } from "../global/foco";

// ═════════════════════════════════════════════════════════════════════════
// «← Macronutrientes» · la vuelta de una página de detalle (un grupo de
// nutrientes, un alimento…) a la lista de la que viene.
//
// SIEMPRE va en el mismo sitio: justo debajo del header, a la izquierda, con el
// mismo formato en toda Nutrición. No volver a poner botones de «volver» a
// medida dentro de cada página de detalle.
// ═════════════════════════════════════════════════════════════════════════
export function VolverBajoHeader({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Reveal direction="right" distance={12} duration={0.5} delay={0.06} w="100%">
      <Box as="button" type="button" onClick={onClick}
           color={FONDO_PAGINA_TURQUESA} fontSize={{ base: "md", md: "lg" }} fontWeight="700"
           letterSpacing="0.04em" mt={-2}
           _hover={{ opacity: 0.8 }}
           _focusVisible={focoBlanco}>
        {`← ${label}`}
      </Box>
    </Reveal>
  );
}

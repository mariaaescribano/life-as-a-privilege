import React from "react";
import { Box, Flex } from "@chakra-ui/react";
import SiteHeader from "./SiteHeader";
import { useInRouterContext, useLocation } from "react-router-dom";
import { LifeLoader, loaderPorClave } from "../metodo/comicLoaders";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";

// Dentro de una disciplina (/metodo|camino|disciplina/<slug>…) solo sale SU loader (en fisiología, el corazón);
// el mandala de la casa queda para el resto de páginas.
const DISCIPLINAS = ["astrologia", "psicologia", "fisiologia", "nutricion", "cultura", "tcm", "cabala", "ayurveda"];
function useLoaderDeDisciplina(): React.ReactNode | null {
  const enRouter = useInRouterContext();
  const ruta = enRouter ? useLocation().pathname : window.location.pathname; // eslint-disable-line react-hooks/rules-of-hooks
  const m = /^\/(?:metodo|camino|disciplina)\/([^/]+)/.exec(ruta);
  const slug = m ? (m[1] === "medicinachina" ? "tcm" : m[1]) : "";
  return DISCIPLINAS.includes(slug) ? loaderPorClave(slug, FONDO_PAGINA_TURQUESA) : null;
}

/**
 * Pantalla de carga "de la casa" para las páginas públicas de conversión
 * (Inicio y El Mapa). Pinta YA el header (para que la barra esté lista cuando
 * se revele la página) y, centrado sobre el turquesa habitual (#008080, sin
 * velo oscuro), el mandala/loto del logo animándose (LifeLoader). Se muestra
 * mientras se precargan las fotos; al terminar, la página entra con animación.
 */
export function LifeLoading({
  variant = "auto",
  soloFlor = false,
}: {
  variant?: "public" | "private" | "auto";
  /** true = siempre la flor de la casa, aunque la ruta sea de una disciplina (las páginas de «Cursos de…»). */
  soloFlor?: boolean;
}) {
  const deDisciplinaRuta = useLoaderDeDisciplina();
  const deDisciplina = soloFlor ? null : deDisciplinaRuta;
  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant={variant} />
      <Flex flex="1" position="relative" align="center" justify="center" overflow="hidden">
        {deDisciplina ?? (
          <Box transform={{ base: "scale(1.4)", md: "scale(1.9)" }}>
            <LifeLoader />
          </Box>
        )}
      </Flex>
    </Box>
  );
}

export default LifeLoading;

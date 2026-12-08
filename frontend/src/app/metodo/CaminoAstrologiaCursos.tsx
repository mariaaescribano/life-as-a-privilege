// El camino especial de la caja «Astrología» del /home: EMPEZAR (el cómic del Origen) → Historia →
// Explicaciones → Cursos. Es la misma vista de cajitas que /camino/<disciplina>, con solo esas tres
// páginas, todas abiertas. Las páginas llevan `?ruta=cursos` para saber que se anda este camino
// (y no el de «Tu carta astral»).
import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { Reveal } from "../../components/global/Reveal";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { CaminoVista } from "../../components/metodo/CaminoVista";
import { astrologiaBg, astrologiaNom, astrologiaTxt } from "../../GlobalVariables";
import { conRuta } from "../../hooks/useRutaCursosAstro";
import { useT } from "../../i18n";

export default function CaminoAstrologiaCursos() {
  const t = useT();
  const navigate = useNavigate();
  const pasos = [
    { n: 1, titulo: t("metodo.astro.paso.historia"), ruta: conRuta("/metodo/astrologia/historia", true), bloqueado: false },
    { n: 2, titulo: t("metodo.astro.paso.explicacion"), ruta: conRuta("/metodo/astrologia/explicacion", true), bloqueado: false },
    { n: 3, titulo: t("metodo.astro.paso.cursos"), ruta: conRuta("/metodo/astrologia/cursos", true), bloqueado: false },
  ];
  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif"
         sx={{ "@media (min-width: 768px)": { zoom: 1.1 } }}>
      <SiteHeader variant="private" />
      <Flex flex="1" direction="column" align="center" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}>
        <Reveal direction="down" distance={18} duration={0.7} w="100%" maxW="850px">
          <MetodoStepHeader
            icon={null}
            title={t("disciplina.astrologia")}
            nom={astrologiaNom}
            bgColor={`${astrologiaBg}dd`}
            color={astrologiaTxt}
            fondoFoto="/img/fondos/astrologia-marmol.webp"
            mb={0}
            hideCursos
          />
        </Reveal>
        <Box w="100%" mt={{ base: 10, md: 14 }}>
          <CaminoVista
            nom={astrologiaNom}
            bg={astrologiaBg}
            txt={astrologiaTxt}
            secciones={[{ pasos }]}
            conInicio={conRuta("/metodo/astrologia/origen", true)}
            onIr={(ruta) => navigate(ruta)}
          />
        </Box>
      </Flex>
      <SiteFooter />
    </Box>
  );
}

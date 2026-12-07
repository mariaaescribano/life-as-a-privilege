import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Text, SimpleGrid } from "@chakra-ui/react";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { NutricionLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { BotonCompania } from "../../components/global/BotonCompania";
import { IndiceNutricion } from "../../components/metodo/IndiceNutricion";
import { Reveal } from "../../components/global/Reveal";
import { AlimentoBox, AlimentoDetalle } from "../../components/metodo/NutricionMateriales";
import { usePrecargarImagenes } from "../../hooks/usePrecargarImagenes";
import { useAlimentos } from "../../hardCoded/espacio/useAlimentos";
import type { Alimento } from "../../hardCoded/espacio/AlimentosNutricion";
import { nutricionBg, nutricionNom, nutricionTxt, NutricionIcon, FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import { useT } from "../../i18n";

// ═════════════════════════════════════════════════════════════════════════
// ALIMENTACIÓN MOLECULAR, directamente en la página (sin popup): la rejilla de
// todos los alimentos (con foto) y, al pulsar uno, su desglose molecular en la
// misma página, con un botón para volver a la rejilla.
// ═════════════════════════════════════════════════════════════════════════
export default function MetodoNutricionAlimentos() {
  const t = useT();
  const navigate = useNavigate();
  const alimentos = useAlimentos();
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<Alimento | null>(null);
  // La rejilla no se enseña hasta tener todas las fotos: así no se rellena a trozos.
  const fotosListas = usePrecargarImagenes(alimentos.map((a) => a.foto));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.nutricion_suscrito) { navigate("/metodo/nutricion"); return; }
      } catch { navigate("/metodo/nutricion"); return; }
      finally { setLoading(false); }
    })();
  }, [navigate]);

  if (loading || !fotosListas) return <NutricionLoading />;

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 4, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="1100px" gap={{ base: 6, md: 8 }}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<NutricionIcon size={{ base: "40px", md: "56px" }} />}
              title={t("metodo.alimentos.materiales")}
              compact
              maxW="960px"
              bgColor={`${nutricionBg}dd`}
              color={nutricionTxt}
              nom={nutricionNom}
              mb={0}
              prev={{ label: `← ${t("metodo.nutri.paso.cursosProfundizar")}`, onClick: () => navigate("/metodo/nutricion/cursos") }}
            />
          </Reveal>

          {sel ? (
            <AlimentoDetalle a={sel} onVolver={() => { setSel(null); window.scrollTo({ top: 0 }); }} />
          ) : (
            <>
              <Reveal direction="up" distance={18} delay={0.1} duration={0.6} w="100%" display="flex" justifyContent="center">
                <Text color={FONDO_PAGINA_TURQUESA} fontSize={{ base: "sm", md: "md" }} fontStyle="italic"
                      textAlign="center" lineHeight="1.8" maxW="620px">
                  {t("metodo.alimentos.elige")}
                </Text>
              </Reveal>

              <SimpleGrid columns={{ base: 2, sm: 3, md: 4 }} spacing={{ base: 4, md: 5 }} w="100%">
                {alimentos.map((a) => (
                  <AlimentoBox key={a.key} a={a} onClick={() => { setSel(a); window.scrollTo({ top: 0 }); }} />
                ))}
              </SimpleGrid>
            </>
          )}

        </Flex>
      </Flex>

      <IndiceNutricion />

      <BotonCompania color={nutricionTxt} bgColor={nutricionBg} disciplinaNom={nutricionNom} />
      <SiteFooter />
    </Box>
  );
}

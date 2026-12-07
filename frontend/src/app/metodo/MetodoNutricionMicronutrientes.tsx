import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../../i18n";
import { Box, Flex, Text } from "@chakra-ui/react";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { NutricionLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { BotonCompania } from "../../components/global/BotonCompania";
import { IndiceNutricion } from "../../components/metodo/IndiceNutricion";
import { SendaNutrientes } from "../../components/metodo/SendaNutrientes";
import { Reveal } from "../../components/global/Reveal";
import { precargarImagenes } from "../../hooks/usePrecargarImagenes";
import {
  nutricionBg, nutricionNom, nutricionTxt, NutricionIcon,
} from "../../GlobalVariables";
import {
  type Nutriente,
} from "../../hardCoded/espacio/NutrientesNutricion";
import { useNutrientesMicro } from "../../hardCoded/espacio/useNutrientes";

import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
// ═════════════════════════════════════════════════════════════════════════
// Página 2 de los nutrientes · MICRONUTRIENTES: lo que se come a pellizcos
// (vitaminas, minerales, fitoquímicos). El reparto entre las tres páginas
// (macro / micro / químicos) se decide en NutrientesNutricion.ts
// (MACRO_KEYS / MICRO_KEYS / QUIMICOS_KEYS).
export default function MetodoNutricionMicronutrientes() {
  // Los grupos de esta página en el idioma activo (el orden y las fotos, del
  // español). Los macro solo se usan para el candado, así que se leen
  // directamente del fichero: de ellos no se pinta ni una palabra.
  const MICRO = useNutrientesMicro();
  const t = useT();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Solo se puede entrar cuando se han REVISADO todos los macronutrientes (si
  // no, se redirige a «Macronutrientes»).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.nutricion_suscrito) { navigate("/metodo/nutricion"); return; }
        // No mostramos la página hasta que TODAS las portadas de los grupos
        // estén descargadas, para que ninguna aparezca de golpe.
        await precargarImagenes(MICRO.map((x) => x.img));
      } catch { navigate("/metodo/nutricion"); return; }
      finally { setLoading(false); }
    })();
  }, [navigate]);

  // El nutriente se marca como REVISADO en su página de detalle (al ver sus
  // subtipos), no aquí. Al volver, la rejilla se remonta y lee lo revisado.
  const abrir = (n: Nutriente) => {
    navigate(`/metodo/nutricion/nutrientes/${n.key}`);
  };

  if (loading) return <NutricionLoading />;

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 4, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="1000px" gap={6}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
          <MetodoStepHeader
            icon={<NutricionIcon size={{ base: "40px", md: "56px" }} />}
            title={t("metodo.nutri.paso.micro")}
            compact
            maxW="1000px"
            bgColor={`${nutricionBg}dd`}
            color={nutricionTxt}
            nom={nutricionNom}
            mb={0}
            prev={{ label: `← ${t("metodo.nutri.paso.macroCorto")}`, onClick: () => navigate("/metodo/nutricion/macronutrientes") }}
            next={{ label: `${t("metodo.nutri.paso.quimicos")} →`, onClick: () => navigate("/metodo/nutricion/quimicos")}}
          />
          </Reveal>

          {/* La frase de los micronutrientes, GRANDE (pedido de la usuaria):
              es la tesis de la página, no una letra pequeña. */}
          <Reveal direction="up" distance={18} delay={0.1} duration={0.6} w="100%" display="flex" justifyContent="center">
            <Text color={FONDO_PAGINA_TURQUESA} fontSize={{ base: "lg", md: "2xl" }} fontStyle="italic"
                  textAlign="center" lineHeight="1.7" maxW="760px">
              {t("metodo.nutri.microIntro")}
            </Text>
          </Reveal>

          <SendaNutrientes pasos={MICRO} onAbrir={abrir} />
        </Flex>
      </Flex>

      <IndiceNutricion />

      <BotonCompania color={nutricionTxt} bgColor={nutricionBg} disciplinaNom={nutricionNom} />
      <SiteFooter />
    </Box>
  );
}

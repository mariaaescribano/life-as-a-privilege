import React, { useEffect, useState } from "react";
import { TEXTO_PAGINA } from "../../GlobalVariables";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { AyurvedaLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { useIlustracionesAyurveda } from "../../components/metodo/IlustracionesAyurveda";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { BotonCompania } from "../../components/global/BotonCompania";
import { IndiceAyurveda } from "../../components/metodo/IndiceAyurveda";
import { Reveal } from "../../components/global/Reveal";
import {
  API_URL,
  AyurvedaIcon, ayurvedaBg, ayurvedaNom, ayurvedaTxt,
  VataIcon, PittaIcon, KaphaIcon,
  vataColor, pittaColor, kaphaColor,
} from "../../GlobalVariables";
import { useT } from "../../i18n";

type Dosha = "vata" | "pitta" | "kapha";

const DOSHA_CARD: Record<Dosha, {
  label: string;
  color: string;
  Icon: any;
  elemento: string;
  esencia: string;
  /** Fondo propio de la tarjeta (sustituye la imagen de la disciplina). */
  bgImg?: string;
}> = {
  vata: {
    label: "Vata",
    color: vataColor,
    Icon: VataIcon,
    elemento: "Aire y Éter",
    esencia: "El movimiento.",
  },
  pitta: {
    label: "Pitta",
    color: pittaColor,
    Icon: PittaIcon,
    elemento: "Fuego y Agua",
    esencia: "La transformación.",
  },
  kapha: {
    label: "Kapha",
    color: kaphaColor,
    Icon: KaphaIcon,
    elemento: "Tierra y Agua",
    esencia: "La estructura.",
  },
};
const DOSHAS: Dosha[] = ["vata", "pitta", "kapha"];

interface Resultado {
  dosha: Dosha;
  vata_score: number;
  pitta_score: number;
  kapha_score: number;
}

export default function MetodoAyurvedaTarjetas() {
  const t = useT();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<Dosha, number> | null>(null);
  // Dosha principal del test. Es el que abre el botón «Prāṇāyāma →»: la práctica
  // es distinta por dosha, así que se entra por el suyo (desde el Índice puede
  // ir a la de cualquier otro).
  const [principal, setPrincipal] = useState<Dosha>("vata");
  const { extra: ilustracionesBtn, modal: ilustracionesModal } = useIlustracionesAyurveda();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }

    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.ayurveda_suscrito) { navigate("/metodo/ayurveda"); return; }

        const res = await axios.get(`${API_URL}/ayurveda/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Sin test hecho no pasa nada: se ven las tres tarjetas, ninguna destacada.
        if (res.data) {
          const r = res.data as Resultado;
          setScores({ vata: r.vata_score, pitta: r.pitta_score, kapha: r.kapha_score });
          if (DOSHAS.includes(r.dosha)) setPrincipal(r.dosha);
        } else {
          setScores({ vata: 0, pitta: 0, kapha: 0 });
        }
      } catch {
        setScores({ vata: 0, pitta: 0, kapha: 0 });
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  if (loading || !scores) {
    return <AyurvedaLoading />;
  }

  // Predominan las dosha(s) con la puntuación máxima (admite empates → bidosha/tridosha).
  const maxScore = Math.max(scores.vata, scores.pitta, scores.kapha);
  const predomina = (d: Dosha) => scores[d] === maxScore && maxScore > 0;

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Box flex="1">
        <Flex
          direction="column"
          alignItems="center"
          gap={{ base: 5, md: 6 }}
          px={{ base: 5, md: 10, lg: 16 }}
          pt={{ base: 8, md: 12 }}
          pb={{ base: 28, md: 36 }}
        >
          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
          <MetodoStepHeader
            icon={<AyurvedaIcon size={{ base: "40px", md: "56px" }} />}
            title={t("metodo.ayur.paso.tresDoshas")}
            pageLabel="4/4"
            bgColor={`${ayurvedaBg}dd`}
            color={ayurvedaTxt}
            nom={ayurvedaNom}
            mb={0}
            prev={{ label: `← ${t("metodo.ayur.paso.resultado")}`, onClick: () => navigate("/metodo/ayurveda/resultado") }}
            extra={ilustracionesBtn}
            next={{ label: `${t("metodo.ayur.paso.pranayama")} →`, onClick: () => navigate(`/metodo/ayurveda/dosha/${principal}/pranayama`) }}
          />
          </Reveal>

          {/* Intro */}
          <Reveal direction="up" distance={20} delay={0.12} duration={0.65} w="100%" display="flex" justifyContent="center">
          <Text
            color={TEXTO_PAGINA}
            fontSize={{ base: "md", md: "lg" }}
            textAlign="center"
            maxW="680px"
            lineHeight="1.8"
          >
            {t("metodo.ayur.tarjetasIntro")}
          </Text>
          </Reveal>

          {/* 3 tarjetas · cada una entra al asomar en pantalla (en móvil van
              apiladas y las de abajo quedan bajo el pliegue); en ordenador,
              escalonadas de izquierda a derecha */}
          <Flex
            w="100%"
            maxW="1040px"
            gap={{ base: 4, md: 5 }}
            flexDirection={{ base: "column", md: "row" }}
            alignItems="stretch"
            justifyContent="center"
            mt={{ base: 1, md: 2 }}
          >
            {DOSHAS.map((d, i) => {
              const cfg = DOSHA_CARD[d];
              const Icon = cfg.Icon;
              const destacada = predomina(d);
              return (
                <Reveal key={d} inView once amount={0.2} direction="up" distance={30} scaleFrom={0.94}
                        duration={0.6} delay={(i % 3) * 0.07} flex="1" display="flex">
                <Box
                  onClick={() => navigate(`/metodo/ayurveda/dosha/${d}`)}
                  cursor="pointer"
                  position="relative"
                  overflow="hidden"
                  flex="1"
                  borderRadius="2xl"
                  border={destacada ? `2px solid ${TEXTO_PAGINA}` : `1px solid ${TEXTO_PAGINA}`}
                  opacity={destacada ? 1 : 0.78}
                  // Solo GLOW (el halo del color del dosha + un blanco suave),
                  // sin la sombra negra de remate que ensuciaba las tarjetas.
                  boxShadow={destacada
                    ? `0 0 0 1px ${cfg.color}55, 0 0 22px ${cfg.color}88, 0 0 50px ${cfg.color}44`
                    : "0 0 14px rgba(255,255,255,0.14), 0 0 30px rgba(255,255,255,0.07)"}
                  transition="all 0.25s ease"
                  _hover={{ transform: "translateY(-4px)", opacity: 1, boxShadow: destacada
                    ? `0 0 0 1px ${cfg.color}66, 0 0 28px ${cfg.color}aa, 0 0 60px ${cfg.color}55`
                    : `0 0 18px ${cfg.color}55, 0 0 36px ${cfg.color}2b` }}
                >
                  <DisciplinaBgLayer nom={ayurvedaNom} borderRadius="2xl" imageSrc={cfg.bgImg} overlay={`${ayurvedaBg}${destacada ? "1a" : "33"}`} />

                  {/* Badge de prioridad */}
                  {destacada && (
                    <Box
                      position="absolute"
                      top={3}
                      right={3}
                      zIndex={2}
                      px={3}
                      py={1}
                      borderRadius="full"
                      bg={cfg.color}
                      color="#fff"
                      fontSize={{ base: "2xs", md: "xs" }}
                      fontWeight="700"
                      letterSpacing="0.12em"
                      textTransform="uppercase"
                      boxShadow={`0 0 14px ${cfg.color}aa`}
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
                    >
                      {t("metodo.ayur.predomina")}
                    </Box>
                  )}

                  <Box position="relative" zIndex={1} px={{ base: 5, md: 5 }} py={{ base: 5, md: 6 }} textAlign="center">
                    <Flex
                      align="center"
                      justify="center"
                      w={{ base: "56px", md: "62px" }}
                      h={{ base: "56px", md: "62px" }}
                      mx="auto"
                      mb={3}
                      borderRadius="full"
                      bg={`${cfg.color}1f`}
                      border={`2px solid ${cfg.color}${destacada ? "" : "66"}`}
                      boxShadow={destacada ? `0 0 18px ${cfg.color}66` : "none"}
                    >
                      <Icon size="34px" color={cfg.color} />
                    </Flex>

                    <Text color={cfg.color} fontSize={{ base: "3xl", md: "4xl" }} fontWeight="700" fontStyle="italic" letterSpacing="0.08em" lineHeight="1">
                      {cfg.label}
                    </Text>
                    <Text color={`${ayurvedaTxt}aa`} fontSize={{ base: "sm", md: "md" }} fontWeight="600" letterSpacing="0.18em" textTransform="uppercase" mt={2}>
                      {cfg.elemento}
                    </Text>

                    <Box h="1px" w="60%" mx="auto" my={3} bgGradient={`linear(to-r, transparent, ${cfg.color}88, transparent)`} />

                    <Text color={ayurvedaTxt} fontSize={{ base: "lg", md: "xl" }} fontWeight="600" lineHeight="1.5">
                      {cfg.esencia}
                    </Text>

                    <Text mt={4} color={cfg.color} fontSize={{ base: "md", md: "lg" }} fontWeight="700" letterSpacing="0.05em">
                      Descubrir {cfg.label} →
                    </Text>
                  </Box>
                </Box>
                </Reveal>
              );
            })}
          </Flex>
        </Flex>
      </Box>

      {ilustracionesModal}

      <BotonCompania color={ayurvedaTxt} bgColor={ayurvedaBg} disciplinaNom={ayurvedaNom} llamadaTitulo="Reserva tu llamada" />

      <IndiceAyurveda />

      <SiteFooter />
    </Box>
  );
}

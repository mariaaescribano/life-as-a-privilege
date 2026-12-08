import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TEXTO_PAGINA } from "../../GlobalVariables";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Text } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import axios from "axios";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { AyurvedaLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { Reveal } from "../../components/global/Reveal";
import { useIlustracionesAyurveda } from "../../components/metodo/IlustracionesAyurveda";
import { ComicPasoModal } from "../../components/metodo/ComicPasoModal";
import { VINETAS_DOSHAS } from "../../components/metodo/HinduismoIlustracionesModal";
import { useComic } from "../../i18n/comics";
import { useT } from "../../i18n";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { BotonCompania } from "../../components/global/BotonCompania";
import { IndiceAyurveda } from "../../components/metodo/IndiceAyurveda";
import {
  API_URL,
  AyurvedaIcon, ayurvedaBg, ayurvedaNom, ayurvedaTxt,
  VataIcon, PittaIcon, KaphaIcon,
  vataColor, pittaColor, kaphaColor,
} from "../../GlobalVariables";
import { preguntasAyurveda } from "../../hardCoded/espacio/PreguntasAyurveda";

type Dosha = "vata" | "pitta" | "kapha";
const GLOW = "none";

const MotionBox = motion(Box) as any;
const EASE = [0.22, 1, 0.36, 1] as const;
const POP = [0.34, 1.56, 0.64, 1] as const; // rebote suave para el "pop" del título

// Coreografía del resultado: las barras se pintan una a una y, al terminar,
// aparece el título del dosha principal con un pequeño rebote.
const BARS_START = 0.35;  // arranque del pintado tras montar la tarjeta
const BAR_STAGGER = 0.62; // separación entre una barra y la siguiente
const BAR_DUR = 0.85;     // lo que tarda cada barra en rellenarse
const TARJETA_ESCALA = 0.8; // la tarjeta del resultado se pinta reducida

// Cuenta ascendente de un número (0 → target) sincronizada con el relleno de la
// barra. Respeta prefers-reduced-motion (salta directo al valor).
function useCountUp(target: number, delay: number, duration: number, enabled: boolean): number {
  const [val, setVal] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled) { setVal(target); return; }
    setVal(0);
    let raf = 0;
    let startTs = 0;
    const tick = (ts: number) => {
      if (!startTs) startTs = ts;
      const t = Math.min(1, (ts - startTs) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => { raf = requestAnimationFrame(tick); }, delay * 1000);
    return () => { clearTimeout(timer); if (raf) cancelAnimationFrame(raf); };
  }, [target, delay, duration, enabled]);
  return val;
}

function CountUp({ value, delay, duration, enabled }: { value: number; delay: number; duration: number; enabled: boolean }) {
  const v = useCountUp(value, delay, duration, enabled);
  return <>{v}</>;
}

const DOSHA_CONFIG: Record<Dosha, { label: string; color: string; Icon: any }> = {
  vata:  { label: "Vata",  color: vataColor,  Icon: VataIcon },
  pitta: { label: "Pitta", color: pittaColor, Icon: PittaIcon },
  kapha: { label: "Kapha", color: kaphaColor, Icon: KaphaIcon },
};
const DOSHAS: Dosha[] = ["vata", "pitta", "kapha"];

interface Resultado {
  dosha: Dosha;
  vata_score: number;
  pitta_score: number;
  kapha_score: number;
  fecha: string;
}

export default function MetodoAyurvedaResultado() {
  const t = useT();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  // Cómic de los doshas: se intercala después del resultado, antes de «Energías».
  const [comicDoshasOpen, setComicDoshasOpen] = useState(false);
  // Sus viñetas en el idioma activo (las mismas que la galería de Ilustraciones).
  const doshasVinetas = useComic("hinduismo-doshas", VINETAS_DOSHAS);
  const { extra: ilustracionesBtn, modal: ilustracionesModal } = useIlustracionesAyurveda();
  const reduce = useReducedMotion();

  // La tarjeta del resultado se pinta a escala 0.8, pero el layout sigue
  // reservando su alto entero: sobra un 20% de hueco vacío debajo. Lo medimos
  // para descontarlo y que la nota de pie suba justo bajo la tarjeta.
  const tarjetaRef = useRef<HTMLDivElement | null>(null);
  const [huecoEscala, setHuecoEscala] = useState(0);
  useLayoutEffect(() => {
    const el = tarjetaRef.current;
    if (!el) return;
    const medir = () => setHuecoEscala(el.offsetHeight * (1 - TARJETA_ESCALA));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resultado]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }

    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.ayurveda_suscrito) { navigate("/metodo/ayurveda"); return; }

        // Lee el resultado del test ya guardado. Si aún no hizo el test, al test.
        const res = await axios.get(`${API_URL}/ayurveda/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Sin test hecho no se bloquea nada: se enseña la página con un aviso.
        if (res.data) setResultado(res.data as Resultado);
      } catch {
        /* sin resultado: se enseña el aviso */
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  if (loading) {
    return <AyurvedaLoading />;
  }

  // Sin el test hecho: la página se puede recorrer igual; solo falta el resultado.
  if (!resultado) {
    return (
      <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
        <SiteHeader variant="private" />
        <Box flex="1">
          <Flex direction="column" alignItems="center" gap={{ base: 4, md: 5 }}
                px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
            <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<AyurvedaIcon size={{ base: "40px", md: "56px" }} />}
              title={t("metodo.ayur.paso.resultado")}
              pageLabel="3/4"
              bgColor={`${ayurvedaBg}dd`}
              color={ayurvedaTxt}
              nom={ayurvedaNom}
              mb={0}
              prev={{ label: `← ${t("metodo.ayur.paso.test")}`, onClick: () => navigate("/metodo/ayurveda/test") }}
              extra={ilustracionesBtn}
              next={{ label: `${t("metodo.ayur.paso.energias")} →`, onClick: () => setComicDoshasOpen(true) }}
            />
            </Reveal>
            <Reveal direction="up" distance={26} scaleFrom={0.98} delay={0.12} duration={0.7} w="100%" display="flex" justifyContent="center">
            <Box position="relative" overflow="hidden" w="100%" maxW="850px" borderRadius="2xl"
                 border={`1px solid ${TEXTO_PAGINA}`} textAlign="center">
              <DisciplinaBgLayer nom={ayurvedaNom} borderRadius="2xl" overlay={`${ayurvedaBg}22`} />
              <Box position="relative" zIndex={1} px={{ base: 6, md: 12 }} py={{ base: 8, md: 12 }}>
                <Text color={ayurvedaTxt} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.8">
                  {t("metodo.ayur.resultadoSinTest")}
                </Text>
              </Box>
            </Box>
            </Reveal>
          </Flex>
        </Box>
        {ilustracionesModal}
        <ComicPasoModal
          isOpen={comicDoshasOpen}
          onClose={() => setComicDoshasOpen(false)}
          onContinue={() => navigate("/metodo/ayurveda/tarjetas")}
          vinetas={doshasVinetas}
          continueLabel={t("metodo.ayur.paso.doshas")}
          themeColor={ayurvedaTxt}
          continueBtnColor={ayurvedaTxt}
          continueBtnBg={ayurvedaBg}
          disciplinaBgImage="/img/fondos/hinduismo.webp"
          disciplinaBgColor={ayurvedaBg}
          textShadow={`0 0 6px ${ayurvedaBg}, 0 0 14px ${ayurvedaBg}, 0 0 26px ${ayurvedaBg}cc`}
        />
        <BotonCompania color={ayurvedaTxt} bgColor={ayurvedaBg} disciplinaNom={ayurvedaNom} llamadaTitulo="Reserva tu llamada" />
        <IndiceAyurveda />
        <SiteFooter />
      </Box>
    );
  }

  const total = preguntasAyurveda.length;
  const scores: Record<Dosha, number> = {
    vata: resultado.vata_score,
    pitta: resultado.pitta_score,
    kapha: resultado.kapha_score,
  };
  const cfg = DOSHA_CONFIG[resultado.dosha];
  const PrincipalIcon = cfg.Icon;

  // El título entra justo después de que la última barra termine de rellenarse.
  const titleDelay = BARS_START + (DOSHAS.length - 1) * BAR_STAGGER + BAR_DUR + 0.25;

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Box flex="1">
        <Flex
          direction="column"
          alignItems="center"
          gap={{ base: 4, md: 5 }}
          px={{ base: 5, md: 10, lg: 16 }}
          pt={{ base: 8, md: 12 }}
          pb={{ base: 28, md: 36 }}
        >
          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
          <MetodoStepHeader
            icon={<AyurvedaIcon size={{ base: "40px", md: "56px" }} />}
            title={t("metodo.ayur.paso.resultado")}
            pageLabel="3/4"
            bgColor={`${ayurvedaBg}dd`}
            color={ayurvedaTxt}
            nom={ayurvedaNom}
            mb={0}
            prev={{ label: `← ${t("metodo.ayur.paso.test")}`, onClick: () => navigate("/metodo/ayurveda/test") }}
            extra={ilustracionesBtn}
            // Después del resultado, antes de «Energías», intercalamos el cómic de los doshas.
            next={{ label: `${t("metodo.ayur.paso.energias")} →`, onClick: () => setComicDoshasOpen(true) }}
          />
          </Reveal>

          {/* Resultado principal — solo el resultado, sin consejos (entra al montar) */}
          <Reveal direction="up" distance={26} scaleFrom={0.98} delay={0.12} duration={0.7} w="100%" display="flex" justifyContent="center">
          <Box
            position="relative"
            overflow="hidden"
            w="100%" maxW="1063px"
            borderRadius="2xl"
            boxShadow={GLOW}
            border={`1px solid ${TEXTO_PAGINA}`}
            textAlign="center"
            mt={{ base: 0, md: 1 }}
            // La escala solo en ESCRITORIO (1063×0,8 ≈ los 850px del header).
            // En móvil el ancho ya lo limita la pantalla y el scale dejaba la
            // tarjeta más estrecha que el header: ahí va a ancho completo.
            transform={{ base: "none", md: `scale(${TARJETA_ESCALA})` }}
            transformOrigin="top center"
            ref={tarjetaRef}
            mb={{ base: 0, md: `-${huecoEscala}px` }}
          >
            <DisciplinaBgLayer nom={ayurvedaNom} borderRadius="2xl" overlay={`${ayurvedaBg}22`} />
            <Box position="relative" zIndex={1} px={{ base: 5, md: 8 }} py={{ base: 6, md: 8 }}>
              {/* Barras de puntuación — se pintan y rellenan una a una */}
              {DOSHAS.map((d, i) => {
                const pct = total > 0 ? Math.round((scores[d] / total) * 100) : 0;
                const dc = DOSHA_CONFIG[d];
                const start = BARS_START + i * BAR_STAGGER;
                return (
                  <MotionBox
                    key={d}
                    mb={{ base: 3.5, md: 4 }}
                    textAlign="left"
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={reduce ? {} : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: start, ease: EASE }}
                  >
                    <Flex justify="space-between" mb={1.5}>
                      <Text color={dc.color} fontWeight="600" fontSize={{ base: "md", md: "lg" }} letterSpacing="0.04em">
                        {dc.label}
                      </Text>
                      <Text color={dc.color} fontWeight="600" fontSize={{ base: "md", md: "lg" }}>
                        <CountUp value={scores[d]} delay={start} duration={BAR_DUR} enabled={!reduce} /> / {total}
                      </Text>
                    </Flex>
                    <Box bg={`${dc.color}22`} borderRadius="full" h="10px" overflow="hidden">
                      <MotionBox
                        bg={dc.color}
                        h="100%"
                        borderRadius="full"
                        boxShadow={`0 0 12px ${dc.color}bb, 0 0 22px ${dc.color}55`}
                        initial={reduce ? false : { width: "0%" }}
                        animate={{ width: `${pct}%` }}
                        transition={reduce ? { duration: 0 } : { duration: BAR_DUR, delay: start, ease: EASE }}
                      />
                    </Box>
                  </MotionBox>
                );
              })}

              {/* Título del dosha principal — aparece al terminar de pintarse las barras */}
              <MotionBox
                mt={{ base: 8, md: 9 }}
                initial={reduce ? false : { opacity: 0, scale: 0.82, y: 12 }}
                animate={reduce ? {} : { opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: titleDelay, ease: POP }}
              >
                <Text color={ayurvedaTxt} fontSize={{ base: "lg", md: "xl" }} fontWeight="700" letterSpacing="0.15em" textTransform="uppercase" mb={4}>
                  {t("metodo.ayur.tuDoshaPrincipal")}
                </Text>
                <MotionBox
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  gap={3}
                  initial={reduce ? false : { opacity: 0, scale: 0.7 }}
                  animate={reduce ? {} : { opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: titleDelay + 0.18, ease: POP }}
                  style={{ filter: `drop-shadow(0 0 18px ${cfg.color}88)` }}
                >
                  <PrincipalIcon size="42px" color={cfg.color} />
                  <Text color={cfg.color} fontSize={{ base: "4xl", md: "5xl" }} fontWeight="700" letterSpacing="0.1em" fontStyle="italic">
                    {cfg.label}
                  </Text>
                </MotionBox>
              </MotionBox>
            </Box>
          </Box>
          </Reveal>

          {/* Nota breve, sin consejos todavía (bajo la tarjeta: entra al asomar) */}
          <Reveal inView once amount={0.2} direction="up" distance={22} duration={0.6} w="100%" display="flex" justifyContent="center">
          <Text
            color={TEXTO_PAGINA}
            fontSize={{ base: "sm", md: "md" }}
            fontStyle="italic"
            textAlign="center"
            maxW="620px"
            lineHeight="1.7"
            mt={0}
          >
            {t("metodo.ayur.resultadoPie")}
          </Text>
          </Reveal>
        </Flex>
      </Box>

      {ilustracionesModal}

      {/* Cómic de los doshas: intercalado después del resultado, antes de «Energías». */}
      <ComicPasoModal
        isOpen={comicDoshasOpen}
        onClose={() => setComicDoshasOpen(false)}
        onContinue={() => navigate("/metodo/ayurveda/tarjetas")}
        vinetas={doshasVinetas}
        continueLabel={t("metodo.ayur.paso.doshas")}
        themeColor={ayurvedaTxt}
        continueBtnColor={ayurvedaTxt}
        continueBtnBg={ayurvedaBg}
        disciplinaBgImage="/img/fondos/hinduismo.webp"
        disciplinaBgColor={ayurvedaBg}
        textShadow={`0 0 6px ${ayurvedaBg}, 0 0 14px ${ayurvedaBg}, 0 0 26px ${ayurvedaBg}cc`}
      />

      <BotonCompania color={ayurvedaTxt} bgColor={ayurvedaBg} disciplinaNom={ayurvedaNom} llamadaTitulo="Reserva tu llamada" />
      <IndiceAyurveda />

      <SiteFooter />
    </Box>
  );
}

import React, { useEffect, useState } from "react";
import { useT } from "../../i18n";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Text } from "@chakra-ui/react";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { CabalaLoading, CabalaLoader } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { PagoCabalaModal } from "../../components/metodo/PagoCabalaModal";
import { IntroComicModal } from "../../components/metodo/IntroComicModal";
import { CabalaIlustracionesModal } from "../../components/metodo/CabalaIlustracionesModal";
import { CABALA_INTRO } from "../../components/metodo/comicCabalaIntro";
import { ComicPasoModal } from "../../components/metodo/ComicPasoModal";
import { CABALA_HISTORIA } from "../../components/metodo/comicCabalaHistoria";
import { useComic } from "../../i18n/comics";
import { useIntroComic } from "../../hooks/useIntroComic";
import { IndiceCabala } from "../../components/metodo/IndiceCabala";
import { CABALA_TOTAL_PAGINAS } from "../../components/metodo/cabalaSefirot";
import { BotonCompania } from "../../components/global/BotonCompania";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { Breathe, Reveal } from "../../components/global/Reveal";
import { cabalaBg, cabalaNom, cabalaTxt, CabalaIcon } from "../../GlobalVariables";
import { irAPagoDisciplina } from "../../components/metodo/pagoDisciplinaLink";
import { CAJA_GLOW } from "../../components/metodo/cabalaGlow";
import { Vivo } from "../../components/metodo/CabalaVivo";

// Halo oscuro (marrón profundo) para leer el texto sobre el fondo de Cábala
// (nebulosa con destellos).
// Sombra OSCURA (casi negra), no del color del fondo: da contraste real al
// texto ámbar (cabalaTxt) sobre el fondo marrón, para que se lea bien.
const INK_SHADOW = "0 1px 4px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.72), 0 0 22px rgba(0,0,0,0.5)";

export default function MetodoCabala() {
  const t = useT();
  // El cómic del Origen de Cábala, en el idioma activo.
  const introVinetas = useComic("cabala-intro", CABALA_INTRO);
  // Cómic de la historia de la Cábala: se intercala al pasar al Árbol de la Vida.
  const historiaVinetas = useComic("cabala-historia", CABALA_HISTORIA);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [suscrito, setSuscrito] = useState(false);
  const [pagoOpen, setPagoOpen] = useState(false);
  const [pagoLoading, setPagoLoading] = useState(false);
  const [pagoError, setPagoError] = useState<string | null>(null);
  const [ilustracionesOpen, setIlustracionesOpen] = useState(false);
  const [comicHistoriaOpen, setComicHistoriaOpen] = useState(false);
  const intro = useIntroComic("metodo-cabala"); // cómic del Origen, 1ª vez

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }

    (async () => {
      try {
        const me = await getUserMe();

        // Sin prerrequisitos: el orden del Mapa es el ACONSEJADO, no obligatorio.
        // Se puede entrar aquí sin haber hecho las anteriores; lo único que hace
        // falta es tener esta disciplina desbloqueada (si no, sale su pago).
        const cabalaSuscrito = !!me.data?.cabala_suscrito;
        setSuscrito(cabalaSuscrito);
        if (!cabalaSuscrito) { /* pago desactivado */ return; }

        // Ya tiene acceso: si es la 1ª vez, muestra el cómic del Origen.
        void intro.checkAndOpen();
      } catch {
        navigate("/home");
        return;
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const pagarCabala = async () => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/welcome"); return; }
    setPagoLoading(true);
    setPagoError(null);
    // Todas las disciplinas se cobran por separado, pero comparten el mismo
    // Payment Link: el scope y el userId viajan en el client_reference_id
    // para que, al volver a /home, el verify sepa qué desbloquear.
    const errPago = irAPagoDisciplina("cabala");
    if (errPago) {
      setPagoError(errPago);
      setPagoLoading(false);
    }
  };

  // Antes del Árbol de la Vida se pasa por el cómic de la historia de la Cábala.
  const comenzar = () => {
    if (!suscrito) { /* pago desactivado */ return; }
    setComicHistoriaOpen(true);
  };

  if (loading) {
    return <CabalaLoading />;
  }

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="850px" gap={7}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<CabalaIcon size={{ base: "40px", md: "56px" }} />}
              title={t("disciplina.cabala")}
              pageLabel={`1/${CABALA_TOTAL_PAGINAS}`}
              compact
              bgColor={`${cabalaBg}dd`}
              color={cabalaTxt}
              nom={cabalaNom}
              mb={0}
              prev={{ label: `← ${t("portada.recorrido")}`, onClick: () => navigate("/camino/cabala") }}
              // Ilustraciones de Cábala: abre el popup con la galería (de momento,
              // estado vacío con las ilustraciones que llegarán).
              extra={{ label: t("metodo.ilustraciones"), onClick: () => setIlustracionesOpen(true)}}
              next={{ label: `${t("metodo.cabala.paso.arbol")} →`, onClick: comenzar }}
            />
          </Reveal>

          {/* ── Bienvenida contemplativa ── */}
          <Reveal direction="up" distance={28} scaleFrom={0.97} delay={0.12} duration={0.75} w="100%">
            {/* El box respira muy despacio (Breathe): vida continua sin moverse
                de sitio, como los paneles grandes de /elMetodo. */}
            <Breathe scale={0.008} duration={7} w="100%">
            <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden" boxShadow={CAJA_GLOW}>
              <DisciplinaBgLayer nom={cabalaNom} borderRadius="2xl" />
              <Box position="relative" zIndex={1} px={{ base: 7, md: 12 }} pt={{ base: 6, md: 8 }} pb={{ base: 10, md: 14 }} textAlign="center">
                <Text
                  color={cabalaTxt}
                  fontSize={{ base: "lg", md: "xl" }}
                  lineHeight="1.9"
                  opacity={0.92}
                  maxW="620px"
                  mx="auto"
                  mb={4}
                  style={{ textShadow: INK_SHADOW }}
                >
                  <Vivo>{t("metodo.gate.cabala.intro1")}</Vivo>
                </Text>
                <Text
                  color={cabalaTxt}
                  fontSize={{ base: "lg", md: "xl" }}
                  lineHeight="1.9"
                  opacity={0.92}
                  maxW="620px"
                  mx="auto"
                  style={{ textShadow: INK_SHADOW }}
                >
                  {t("metodo.gate.cabala.corazon")}{" "}
                  <Box as="span" fontStyle="italic" color={cabalaTxt}>{t("metodo.gate.cabala.arbol")}</Box>
                  {t("metodo.gate.cabala.intro2")}
                </Text>
              </Box>
            </Box>
            </Breathe>
          </Reveal>
        </Flex>
      </Flex>

      {/* Intro (1ª vez): cómic del Origen de Cábala. */}
      <IntroComicModal
        isOpen={intro.open}
        vinetas={introVinetas}
        themeColor={cabalaTxt}
        textColor={cabalaTxt}
        luzFoto={cabalaTxt}
        fotoMagica
        disciplinaBgImage="/img/fondos/cabala.webp"
        disciplinaBgColor={cabalaBg}
        continueLabel={t("disciplina.cabala")}
        onContinue={intro.close}
        onFinish={intro.finish}
        loader={<CabalaLoader color={cabalaTxt} />}
        onClose={intro.close}
      />

      {/* Cómic de la historia de la Cábala: intercalado antes del Árbol de la Vida. */}
      <ComicPasoModal
        isOpen={comicHistoriaOpen}
        onClose={() => setComicHistoriaOpen(false)}
        onContinue={() => navigate("/metodo/cabala/arbol")}
        vinetas={historiaVinetas}
        continueLabel={t("metodo.cabala.paso.arbol")}
        themeColor={cabalaTxt}
        textColor={cabalaTxt}
        textShadow={INK_SHADOW}
        luzFoto={cabalaTxt}
        fotoMagica
        disciplinaBgImage="/img/fondos/cabala.webp"
        disciplinaBgColor={cabalaBg}
        botonNitido
        loader={<CabalaLoader color={cabalaTxt} />}
      />

      <CabalaIlustracionesModal isOpen={ilustracionesOpen} onClose={() => setIlustracionesOpen(false)} />

      <BotonCompania color={cabalaTxt} bgColor={cabalaBg} disciplinaNom={cabalaNom} />

      <SiteFooter />

      <PagoCabalaModal
        isOpen={pagoOpen && !suscrito}
        onClose={() => setPagoOpen(false)}
        onPagar={pagarCabala}
        loading={pagoLoading}
        error={pagoError}
      />

      <IndiceCabala />
    </Box>
  );
}

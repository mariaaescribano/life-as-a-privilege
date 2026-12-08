// ─────────────────────────────────────────────────────────────────────────
// PÁGINA · ACE — Experiencias Adversas en la Infancia  ·  7/16
//
// Entre «Necesidades» y «Heridas» (bloque de infancia: lo que necesitaste →
// lo que viviste → las heridas que dejó). Un test de 10 preguntas Sí/No que,
// al completarse, revela la puntuación, su interpretación y —con honestidad y
// esperanza— qué se sabe de estas experiencias.
//
// NO es un diagnóstico: es un espejo de autoconocimiento. Ver la nota de
// psicologiaRecorrido.ts (ACE_ESPERANZA.caveat) y el «Aviso importante» del
// inicio del recorrido.
//
// Datos: data.ace.respuestas = { [key]: "si" | "no" } (se guarda al instante).
// ─────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import axios from "axios";
import { getUserMe } from "../../api/userMe";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { AyudaRecorrido } from "../../components/metodo/AyudaRecorrido";
import { PsicologiaLoading } from "../../components/metodo/comicLoaders";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { IntroRecorrido } from "../../components/metodo/IntroRecorrido";
import { DisciplinaBgLayer } from "../../components/global/DisciplinaBgLayer";
import { ComicPasoModal } from "../../components/metodo/ComicPasoModal";
import { COMIC_ACE } from "../../components/metodo/comicAce";
import { useComic } from "../../i18n/comics";
import { useT } from "../../i18n";
import {
  experienciaById,
  aceRespondidas,
  aceCompleto,
  type LineaDeVidaData,
  type AceRespuesta,
} from "../../components/metodo/psicologiaRecorrido";
import { useAceIntro, useAcePreguntas } from "../../components/metodo/psicologiaRecorrido.en";
import { glowPanel, glowHeader, azulBorde } from "../../components/metodo/psicologiaGlow";
import { flushSaves } from "../../utils/flushSaves";
import { Reveal } from "../../components/global/Reveal";
import {
  API_URL,
  neuropsicologiaBg,
  neuropsicologiaNom,
  neuropsicologiaTxt,
  NeuropsicologiaIcon,
} from "../../GlobalVariables";

const TINTA = neuropsicologiaTxt;
const PAPEL = "#fbf4e8";
const INK_SHADOW = `0 1px 2px ${PAPEL}, 0 0 6px ${PAPEL}, 0 0 13px ${neuropsicologiaBg}`;

export default function MetodoPsicologiaAce() {
  const t = useT();
  const navigate = useNavigate();
  const { experienciaId } = useParams<{ experienciaId: string }>();
  const exp = experienciaById(experienciaId || "");
  // El texto del test, en el idioma activo (la estructura la manda el español).
  const aceIntro = useAceIntro();
  const acePreguntas = useAcePreguntas();

  const [loading, setLoading] = useState(true);
  const [respuestas, setRespuestas] = useState<Record<string, AceRespuesta>>({});
  const [guardando, setGuardando] = useState(false);
  // Cómic «Los ACE»: se intercala al ir al resultado (desde el header o el
  // botón). Solo aquí — no forma parte de las Ilustraciones del material.
  const [comicOpen, setComicOpen] = useState(false);
  // Las viñetas en el idioma activo (el español manda: fotos y orden salen de él).
  const comicVinetas = useComic("psicologia-ace", COMIC_ACE);
  const dataRef = useRef<LineaDeVidaData>({});
  const resultadoRef = useRef<HTMLDivElement | null>(null);
  // Último guardado en vuelo: se espera (flush) antes de navegar al resultado,
  // que rebota si lee del backend un ACE aún incompleto (red lenta).
  const savePromiseRef = useRef<Promise<unknown>>(Promise.resolve());
  const yaCompleto = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { navigate("/welcome"); return; }
    if (!exp) { navigate("/metodo/psicologia", { replace: true }); return; }

    (async () => {
      try {
        const me = await getUserMe();
        if (!me.data?.psicologia_suscrito) { navigate("/metodo/psicologia", { replace: true }); return; }

        const psi = await axios.get(`${API_URL}/metodo-psicologia/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d: LineaDeVidaData = psi.data?.data || {};
        dataRef.current = d;
        const r = d.ace?.respuestas && typeof d.ace.respuestas === "object" ? { ...d.ace.respuestas } : {};
        setRespuestas(r);
        yaCompleto.current = aceCompleto(d);
      } catch {
        // silencioso
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experienciaId]);

  const marcar = (key: string, value: AceRespuesta) => {
    const next = { ...respuestas, [key]: value };
    setRespuestas(next);

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) return;
    setGuardando(true);
    const payload = { ...dataRef.current, ace: { respuestas: next } };
    dataRef.current = payload;
    // Los guardados van EN FILA: si salieran a la vez podrían llegar desordenados y el servidor
    // se quedaría con uno viejo (9 respuestas), y el resultado nos devolvería a este test.
    const cola = savePromiseRef.current.then(() => axios.patch(
      `${API_URL}/metodo-psicologia/${userId}`,
      { data: dataRef.current },
      { headers: { Authorization: `Bearer ${token}` } },
    )).catch(() => { /* silencioso */ });
    savePromiseRef.current = cola;
    cola.finally(() => { if (savePromiseRef.current === cola) setGuardando(false); });

    // Al completar la última respuesta por primera vez, llevamos la vista al
    // botón de resultado con suavidad.
    const data: LineaDeVidaData = { ...dataRef.current, ace: { respuestas: next } };
    if (aceCompleto(data) && !yaCompleto.current) {
      yaCompleto.current = true;
      setTimeout(() => resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 220);
    }
  };

  if (loading) {
    return <PsicologiaLoading />;
  }
  if (!exp) return null;

  const data: LineaDeVidaData = { ...dataRef.current, ace: { respuestas } };
  const respondidas = aceRespondidas(data);
  const total = acePreguntas.length;
  const completo = aceCompleto(data);

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10, lg: 16 }} pt={{ base: 8, md: 12 }} pb={{ base: 28, md: 36 }}>
        <Flex direction="column" align="center" w="100%" maxW="820px" gap={{ base: 7, md: 9 }}>

          <Reveal direction="down" distance={16} duration={0.6} w="100%" display="flex" justifyContent="center">
            <MetodoStepHeader
              icon={<NeuropsicologiaIcon size={{ base: "38px", md: "52px" }} />}
              title={t("metodo.psico.paso.ace")}
              bgColor={`${neuropsicologiaBg}f0`}
              color={neuropsicologiaTxt}
              nom={neuropsicologiaNom}
              step={{ current: 3, total: 26 }}
              mb={0}
              boxShadow={glowHeader}
              prev={{ label: `← ${t("metodo.psico.paso.problemas")}`, onClick: () => navigate(`/metodo/psicologia/${exp.id}/problema`) }}
              next={{
                label: `${t("metodo.psico.paso.resultadoAce")} →`,
                onClick: () => setComicOpen(true),
              }}
            />
          </Reveal>

          {/* ── Sobre el turquesa: subtítulo + acceso a la explicación + progreso ── */}
          <Reveal direction="up" distance={34} scaleFrom={0.97} delay={0.12} duration={0.75} w="100%" display="flex" justifyContent="center">
          <Flex direction="column" align="center" gap={{ base: 4, md: 5 }} w="100%" maxW="640px">
            <IntroRecorrido>{aceIntro.subtituloTurquesa}</IntroRecorrido>

            {/* Progreso */}
            <Flex align="center" gap={3} w="100%" maxW="380px">
              <Box flex="1" h="7px" borderRadius="full" bg={`${FONDO_PAGINA_TURQUESA}22`} overflow="hidden">
                <Box h="100%" borderRadius="full" w={`${(respondidas / total) * 100}%`}
                     bg={TINTA} boxShadow={`0 0 10px ${TINTA}cc`} transition="width 0.4s ease" />
              </Box>
              <Text color={FONDO_PAGINA_TURQUESA} fontSize="sm" fontWeight="700" whiteSpace="nowrap">
                {respondidas}/{total}
              </Text>
            </Flex>
          </Flex>
          </Reveal>

          {/* ── Las 10 preguntas · cada una entra al asomar en pantalla ──
               Un <Reveal inView> POR tarjeta (no en la columna entera: la lista
               mide varias pantallas y caería en la trampa del `amount`). */}
          <Flex direction="column" w="100%" gap={{ base: 3.5, md: 4 }}>
            {acePreguntas.map((p, i) => {
              const elegido = respuestas[p.key];
              return (
                <Reveal key={p.key} inView once amount={0.2} direction="up" distance={24} duration={0.65}
                        delay={Math.min((i % 4) * 0.07, 0.35)} w="100%">
                <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden"
                     border={azulBorde} boxShadow={glowPanel}>
                  <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
                  <Flex position="relative" zIndex={1} direction={{ base: "column", md: "row" }}
                        align={{ base: "stretch", md: "center" }} gap={{ base: 4, md: 6 }}
                        px={{ base: 5, md: 8 }} py={{ base: 5, md: 6 }}>

                    {/* Texto de la pregunta */}
                    <Box flex="1" minW={0}>
                      <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} fontWeight="600" lineHeight="1.5"
                            style={{ textShadow: INK_SHADOW }}>
                        {p.pregunta}
                      </Text>
                      {p.apoyo && (
                        <Text color={TINTA} fontSize={{ base: "sm", md: "md" }} fontStyle="italic" opacity={0.82}
                              mt={1.5} lineHeight="1.55" style={{ textShadow: INK_SHADOW }}>
                          {p.apoyo}
                        </Text>
                      )}
                    </Box>

                    {/* Botones Sí / No */}
                    <Flex gap={2.5} flexShrink={0} justify={{ base: "center", md: "flex-end" }}>
                      {(["si", "no"] as AceRespuesta[]).map((op) => {
                        const activo = elegido === op;
                        const esSi = op === "si";
                        return (
                          <Box
                            key={op}
                            as="button"
                            onClick={() => marcar(p.key, op)}
                            minW={{ base: "88px", md: "76px" }}
                            px={5}
                            py={2.5}
                            borderRadius="full"
                            bg={activo ? TINTA : "rgba(255,251,243,0.55)"}
                            border={`1.5px solid ${activo ? TINTA : `${TINTA}55`}`}
                            color={activo ? PAPEL : TINTA}
                            fontFamily="'EB Garamond', serif"
                            fontWeight="700"
                            fontSize={{ base: "md", md: "md" }}
                            letterSpacing="0.03em"
                            cursor="pointer"
                            boxShadow={activo ? `0 4px 16px ${TINTA}66` : "none"}
                            transition="all 0.18s"
                            _hover={{ transform: "translateY(-2px)", bg: activo ? TINTA : `${TINTA}22`,
                                      boxShadow: `0 6px 20px ${TINTA}55` }}
                            style={activo ? { textShadow: "0 1px 3px rgba(60,28,10,0.45)" } : { textShadow: `0 1px 2px ${PAPEL}` }}
                          >
                            {esSi ? "Sí" : "No"}{activo ? " ✓" : ""}
                          </Box>
                        );
                      })}
                    </Flex>
                  </Flex>
                </Box>
                </Reveal>
              );
            })}
          </Flex>

          {guardando && (
            <Text color={FONDO_PAGINA_TURQUESA} fontSize="xs" fontStyle="italic">{t("metodo.psico.guardando")}</Text>
          )}

          {/* ── Al completar las 10: invitación a ver el resultado ── */}
          {completo && (
            <Reveal inView once amount={0.2} direction="up" distance={34} scaleFrom={0.97} duration={0.75} w="100%">
            <Box ref={resultadoRef} w="100%" scrollMarginTop={{ base: 4, md: 6 }}>
              <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden"
                   border={azulBorde} boxShadow={glowPanel}>
                <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
                <Flex position="relative" zIndex={1} direction="column" align="center" textAlign="center"
                      gap={{ base: 4, md: 5 }} px={{ base: 6, md: 10 }} py={{ base: 14, md: 20 }}>
                  <Text color={TINTA} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" lineHeight="1.3"
                        style={{ textShadow: INK_SHADOW }}>{t("metodo.psico.testTerminado")}</Text>
                  <Text color={TINTA} fontSize={{ base: "md", md: "lg" }} lineHeight="1.8" opacity={0.92}
                        maxW="520px" style={{ textShadow: INK_SHADOW }}>{t("metodo.psico.testTerminadoPie")}</Text>
                  <Box as="button" onClick={() => setComicOpen(true)}
                       position="relative" overflow="hidden" px={8} py={3} borderRadius="full"
                       bg={TINTA} border={`1.5px solid ${TINTA}`} fontFamily="'EB Garamond', serif"
                       fontWeight="700" fontSize={{ base: "md", md: "lg" }} letterSpacing="0.04em" cursor="pointer"
                       boxShadow={`0 2px 14px rgba(0,0,0,0.22), 0 0 16px ${TINTA}3a`} transition="all 0.2s"
                       _hover={{ transform: "translateY(-2px)", boxShadow: `0 4px 18px rgba(0,0,0,0.28), 0 0 22px ${TINTA}5a` }}>
                    <Box as="span" position="relative" zIndex={1} color={neuropsicologiaBg}
                         style={{ textShadow: `0 1px 2px rgba(0,0,0,0.3)` }}>{t("metodo.psico.verMiResultado")}</Box>
                  </Box>
                </Flex>
              </Box>
            </Box>
            </Reveal>
          )}
        </Flex>
      </Flex>

      <AyudaRecorrido pagina="ace" />

      {/* Cómic «Los ACE» — se muestra entre el test y el resultado. Al terminarlo
          (o pulsar «Resultado →») avanza a ace-resultado. */}
      <ComicPasoModal
        isOpen={comicOpen}
        onClose={() => setComicOpen(false)}
        onContinue={async () => { await savePromiseRef.current; await flushSaves(); navigate(`/metodo/psicologia/${exp.id}/ace-resultado`); }}
        vinetas={comicVinetas}
        continueLabel={t("comun.continuar")}
        botonNitido
        themeColor={neuropsicologiaTxt}
        disciplinaBgImage="/img/fondos/psciologia.webp"
        disciplinaBgColor={neuropsicologiaBg}
        textShadow={`0 1px 2px ${PAPEL}, 0 0 6px ${PAPEL}, 0 0 13px ${neuropsicologiaBg}`}
      />

      <SiteFooter />
    </Box>
  );
}

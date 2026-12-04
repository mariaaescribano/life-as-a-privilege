// La LÍNEA DE VIDA dentro del camino de Psicología (/camino/psicologia): arriba una caja donde se
// escribe la edad (o el año de nacimiento) y, al instante, debajo se coloca la línea con un círculo
// por cada año, de 5 en 5 (3 en 3 en móvil) y las flechas de abajo para moverse. Es la MISMA línea
// y los MISMOS datos (`data.edad`) que la del paso «Línea de Vida» del recorrido: pulsar un año lleva
// a ese año dentro del recorrido.
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Box, Flex, Input, Text, useBreakpointValue } from "@chakra-ui/react";
import { API_URL, neuropsicologiaNom, neuropsicologiaTxt } from "../../GlobalVariables";
import { DisciplinaBgLayer } from "../global/DisciplinaBgLayer";
import { useT } from "../../i18n";
import { AZUL, glowPanel, azulBorde } from "./psicologiaGlow";
import {
  ANO_GESTACION, anoNatural, estadoDelAno, tramosDeAnios,
  type EstadoAno, type LineaDeVidaData,
} from "./psicologiaRecorrido";
import { useExperiencias } from "./psicologiaRecorrido.en";

const TINTA = neuropsicologiaTxt;
const PAPEL = "#fbf4e8";

/** Un año escrito (1900 en adelante) es el de nacimiento; si no, es la edad. Fuera de 1–120 años: null. */
export function edadDeLoEscrito(txt: string, anioActual: number): number | null {
  const n = parseInt(txt.trim(), 10);
  if (!Number.isFinite(n)) return null;
  const edad = n >= 1900 ? anioActual - n : n;
  return edad >= 1 && edad <= 120 ? edad : null;
}

const colorNodo = (estado: EstadoAno) =>
  estado === "completado"
    ? { bg: TINTA, color: PAPEL, border: TINTA, shadow: `0 0 16px ${TINTA}88, 0 0 30px ${TINTA}55`, op: 1 }
    : estado === "sin-recuerdos"
    ? { bg: `${TINTA}55`, color: PAPEL, border: `${TINTA}99`, shadow: `0 0 10px ${TINTA}44`, op: 0.92 }
    : { bg: "rgba(255,251,243,0.45)", color: `${TINTA}99`, border: `${TINTA}3a`, shadow: "none", op: 0.85 };

const Flecha = ({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) => (
  <Box
    as="button"
    type="button"
    onClick={disabled ? undefined : onClick}
    aria-label={dir === "prev" ? "←" : "→"}
    w="44px"
    h="44px"
    borderRadius="full"
    bg="rgba(255,251,243,0.55)"
    border={`1px solid ${TINTA}${disabled ? "22" : "55"}`}
    color={`${TINTA}${disabled ? "44" : "ff"}`}
    display="flex"
    alignItems="center"
    justifyContent="center"
    fontSize="xl"
    cursor={disabled ? "not-allowed" : "pointer"}
    opacity={disabled ? 0.5 : 1}
    transition="all 0.2s ease"
    _hover={disabled ? {} : { bg: "rgba(255,251,243,0.85)", borderColor: TINTA, transform: "translateY(-2px)", boxShadow: `0 0 14px ${AZUL}66, 0 0 30px ${AZUL}33` }}
    _focusVisible={{ outline: `2px solid ${TINTA}cc`, outlineOffset: "2px" }}
  >
    {dir === "prev" ? "←" : "→"}
  </Box>
);

export default function LineaDeVidaCamino() {
  const t = useT();
  const navigate = useNavigate();
  const experiencia = useExperiencias()[0];
  const anioActual = new Date().getFullYear();
  const [data, setData] = useState<LineaDeVidaData>({});
  const [texto, setTexto] = useState("");
  const [tramoIdx, setTramoIdx] = useState(0);
  const cargado = useRef(false);
  const guardando = useRef<number | undefined>(undefined);
  const porTramo = useBreakpointValue({ base: 3, md: 5 }) ?? 5;

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const cab = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (!userId || !token) return;
    axios.get(`${API_URL}/metodo-psicologia/${userId}`, cab)
      .then((r) => {
        const d: LineaDeVidaData = r.data?.data || {};
        setData(d);
        if (typeof d.edad === "number") setTexto(String(d.edad));
      })
      .catch(() => { /* silencioso */ })
      .finally(() => { cargado.current = true; });
    return () => window.clearTimeout(guardando.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const edad = typeof data.edad === "number" ? data.edad : 0;
  const tramos = useMemo(() => (edad > 0 ? tramosDeAnios(edad, porTramo) : []), [edad, porTramo]);
  useEffect(() => {
    if (tramos.length > 0 && tramoIdx > tramos.length - 1) setTramoIdx(tramos.length - 1);
  }, [tramos.length, tramoIdx]);

  // Al escribir: se coloca solo (sin botón) y, un momento después de parar de teclear, se guarda.
  const escribir = (v: string) => {
    setTexto(v);
    const e = edadDeLoEscrito(v, anioActual);
    if (e === null || !cargado.current) return;
    const next = { ...data, edad: e };
    setData(next);
    setTramoIdx(0);
    window.clearTimeout(guardando.current);
    guardando.current = window.setTimeout(() => {
      axios.patch(`${API_URL}/metodo-psicologia/${userId}`, { data: next }, cab).catch(() => { /* silencioso */ });
    }, 700);
  };

  const invalido = texto.trim() !== "" && edadDeLoEscrito(texto, anioActual) === null;
  const tramo = tramos[tramoIdx] || [];

  return (
    <Flex direction="column" align="center" w="100%" maxW="850px" gap={{ base: 5, md: 6 }}>
      <Input
        value={texto}
        onChange={(e) => escribir(e.target.value)}
        inputMode="numeric"
        maxLength={4}
        placeholder={t("metodo.psico.edadOAnio")}
        aria-invalid={invalido}
        textAlign="center"
        w={{ base: "100%", md: "340px" }}
        h="52px"
        borderRadius="full"
        bg="transparent"
        border={`1.5px solid ${invalido ? "#b3261e" : TINTA}`}
        color={TINTA}
        fontFamily="'EB Garamond', serif"
        fontSize="xl"
        fontWeight="600"
        _placeholder={{ color: `${TINTA}99`, fontStyle: "italic", fontWeight: 400 }}
        _hover={{ borderColor: TINTA }}
        _focusVisible={{ borderColor: TINTA, boxShadow: `0 0 0 2px ${TINTA}55` }}
      />

      {edad > 0 && (
        <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden" border={azulBorde} boxShadow={glowPanel}>
          <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
          <Box position="relative" zIndex={1} px={{ base: 5, md: 10 }} pt={{ base: 6, md: 8 }} pb={{ base: 8, md: 10 }}>
            <Text textAlign="center" color={TINTA} fontSize={{ base: "sm", md: "md" }} letterSpacing="0.18em" textTransform="uppercase" opacity={0.7} fontWeight="600" mb={{ base: 7, md: 9 }}>
              {tramo.length > 0 && (tramo[0] === ANO_GESTACION
                ? t("metodo.psico.tramoAntesDeNacer", { fin: tramo[tramo.length - 1] })
                : t("metodo.psico.tramoAnios", { desde: tramo[0], hasta: tramo[tramo.length - 1] }))}
            </Text>

            <Flex key={`${porTramo}-${tramoIdx}`} align="flex-start" justify="center" wrap="nowrap">
              {tramo.map((edadAno, i, arr) => {
                const estado = estadoDelAno(data, edadAno);
                const est = colorNodo(estado);
                const lit = (i > 0 && estadoDelAno(data, arr[i - 1]) !== "vacio" && estado !== "vacio") || arr[i - 1] === ANO_GESTACION;
                return (
                  <React.Fragment key={edadAno}>
                    {i > 0 && (
                      <Box flex="1" maxW={{ base: "26px", md: "52px" }} h="2px" mt={{ base: "21px", md: "27px" }}
                           bg={lit ? TINTA : `${TINTA}30`} boxShadow={lit ? `0 0 8px ${TINTA}66` : "none"} />
                    )}
                    <Flex direction="column" align="center" gap={1.5} flexShrink={0}>
                      <Box
                        as="button"
                        type="button"
                        onClick={() => experiencia && navigate(`/metodo/psicologia/${experiencia.id}?ano=${edadAno}`)}
                        w={{ base: "44px", md: "56px" }}
                        h={{ base: "44px", md: "56px" }}
                        borderRadius="full"
                        bg={est.bg}
                        color={est.color}
                        border={`2px solid ${est.border}`}
                        boxShadow={est.shadow}
                        opacity={est.op}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontFamily="'EB Garamond', serif"
                        fontWeight="700"
                        fontSize={{ base: "lg", md: "xl" }}
                        cursor="pointer"
                        transition="all 0.22s ease"
                        _hover={{ transform: "translateY(-3px)", boxShadow: `0 0 20px ${TINTA}99` }}
                        _focusVisible={{ outline: `2px solid ${TINTA}cc`, outlineOffset: "2px" }}
                      >
                        {edadAno === ANO_GESTACION ? null : edadAno}
                      </Box>
                      <Text color={TINTA} fontSize={{ base: "2xs", md: "xs" }} opacity={0.65} textAlign="center" lineHeight="1.15"
                            whiteSpace={edadAno === ANO_GESTACION ? "normal" : "nowrap"}
                            maxW={edadAno === ANO_GESTACION ? { base: "48px", md: "60px" } : undefined} minH="2.3em">
                        {edadAno === ANO_GESTACION ? t("metodo.psico.antesDeNacer") : anoNatural(edad, edadAno, anioActual)}
                      </Text>
                    </Flex>
                  </React.Fragment>
                );
              })}
            </Flex>

            {tramos.length > 1 && (
              <Flex align="center" justify="center" gap={6} mt={{ base: 8, md: 10 }}>
                <Flecha dir="prev" disabled={tramoIdx === 0} onClick={() => setTramoIdx((i) => Math.max(0, i - 1))} />
                <Text color={TINTA} fontSize="sm" opacity={0.7} letterSpacing="0.06em" minW="60px" textAlign="center">
                  {tramoIdx + 1} / {tramos.length}
                </Text>
                <Flecha dir="next" disabled={tramoIdx === tramos.length - 1} onClick={() => setTramoIdx((i) => Math.min(tramos.length - 1, i + 1))} />
              </Flex>
            )}
          </Box>
        </Box>
      )}
    </Flex>
  );
}

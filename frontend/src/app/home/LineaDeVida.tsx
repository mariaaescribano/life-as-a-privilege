// «LÍNEA DE VIDA»: una línea horizontal dividida en puntos, uno por año de vida. Al pulsar un punto se abre
// un popup con «1990 · 28 años», una separación, una caja para escribir y «Añadir»; debajo, todo lo que se
// va añadiendo (una lista). «Añadir» suma la línea nueva al texto que ya había de ese año y lo guarda en la BD.
// La EDAD (cuántos puntos hay) sale de la fecha de nacimiento de la carta astral, o la fija María en «Datos».
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box, Divider, Flex, Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Text, Textarea,
} from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { Reveal } from "../../components/global/Reveal";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { glowHeader } from "../../components/metodo/FotoBox";
import { focoBlanco } from "../../components/global/foco";
import { LifeLoading } from "../../components/global/LifeLoading";
import {
  API_URL, FONDO_PAGINA_BEIGE as BEIGE, FONDO_PAGINA_TURQUESA as T,
  neuropsicologiaNom, neuropsicologiaBg, neuropsicologiaTxt,
} from "../../GlobalVariables";
import { useT } from "../../i18n";

// El hito conserva los campos antiguos (tipo, tono…) para no pisarlos; aquí solo se usa `recuerdo`, una línea por apunte.
interface Hito { edad: number; tipo: string; recuerdo: string; sintio: string; con_quien: string; tono: number }
interface Rio { edad: number | null; anioNacimiento: number | null; hitos: Hito[]; esMaria?: boolean; sinTabla?: boolean }

const lineas = (texto: string | undefined): string[] => (texto ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

const Pildora = ({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) => (
  <Box
    as="button"
    type="button"
    onClick={onClick}
    disabled={disabled}
    px={6}
    py="8px"
    borderRadius="full"
    border={`1.5px solid ${T}`}
    bg="transparent"
    color={T}
    fontSize="md"
    fontWeight="600"
    opacity={disabled ? 0.5 : 1}
    cursor={disabled ? "default" : "pointer"}
    boxShadow={glowHeader(T)}
    _focusVisible={focoBlanco}
    transition="background 0.2s, color 0.2s"
    _hover={disabled ? undefined : { bg: T, color: BEIGE }}
  >
    {children}
  </Box>
);

export default function LineaDeVida() {
  const t = useT();
  const userId = localStorage.getItem("userId") ?? "";
  const [rio, setRio] = useState<Rio | null>(null);
  const [abierto, setAbierto] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vivo = true;
    axios.get<Rio>(`${API_URL}/linea-vida/${userId}`).then((r) => { if (vivo) setRio({ ...r.data, hitos: Array.isArray(r.data.hitos) ? r.data.hitos : [] }); })
      .catch(() => { if (vivo) setRio({ edad: null, anioNacimiento: null, hitos: [] }); });
    return () => { vivo = false; };
  }, [userId]);

  if (!rio) return <LifeLoading />;

  const edad = rio.edad;
  const hitoDe = (e: number) => rio.hitos.find((h) => h.edad === e);
  const etiquetaEdad = (e: number) => (e === 0 ? t("lineaVida.anio0") : e === 1 ? t("lineaVida.anio1") : t("lineaVida.anio", { n: e }));
  const tituloDe = (e: number) => (rio.anioNacimiento !== null ? `${rio.anioNacimiento + e} · ${etiquetaEdad(e)}` : etiquetaEdad(e));

  const abrir = (e: number) => { setAbierto(e); setNuevo(""); setError(false); };
  const cerrar = () => { setAbierto(null); setNuevo(""); setError(false); };

  const anadir = async () => {
    if (abierto === null || guardando) return;
    const linea = nuevo.replace(/\s*\n+\s*/g, " ").trim();
    if (!linea) return;
    const previo = hitoDe(abierto);
    const hito: Hito = {
      edad: abierto,
      tipo: previo?.tipo ?? "recuerdo",
      sintio: previo?.sintio ?? "",
      con_quien: previo?.con_quien ?? "",
      tono: previo?.tono ?? 0,
      recuerdo: [...lineas(previo?.recuerdo), linea].join("\n"),
    };
    setGuardando(true);
    setError(false);
    try {
      await axios.put(`${API_URL}/linea-vida/${userId}/hito`, hito);
      setRio((r) => (r ? { ...r, hitos: [...r.hitos.filter((h) => h.edad !== abierto), hito] } : r));
      setNuevo("");
    } catch {
      setError(true);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg={BEIGE} fontFamily="'EB Garamond', serif" color={T}>
      <SiteHeader variant="private" />
      <Flex flex="1" direction="column" align="center" px={{ base: 4, md: 10 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}>
        <Box w="100%" maxW="1180px">
          {/* El header de Psicoeducación: su mármol y el título «Línea de Vida». */}
          <Reveal direction="down" distance={18} duration={0.7} w="100%" maxW="850px" mx="auto">
            <MetodoStepHeader
              icon={null}
              title={t("lineaVida.header")}
              nom={neuropsicologiaNom}
              bgColor={`${neuropsicologiaBg}dd`}
              color={neuropsicologiaTxt}
              fondoFoto="/img/fondos/psciologia-marmol.webp"
              mb={0}
            />
          </Reveal>

          {edad === null ? (
            <Text textAlign="center" fontSize={{ base: "lg", md: "xl" }} mt={14}>
              {rio.sinTabla ? t("lineaVida.sinTabla") : rio.esMaria ? t("lineaVida.sinCrearMaria") : t("lineaVida.sinCrear")}
            </Text>
          ) : (
            <Reveal direction="up" distance={22} duration={0.9} delay={0.3}>
              {/* La línea: un punto por año; relleno si ese año ya tiene algo escrito. Se desliza de lado si no cabe. */}
              <Box mt={{ base: 14, md: 20 }} overflowX="auto" pb={4}>
                <Flex minW="max-content" mx="auto" w="fit-content">
                  {Array.from({ length: edad + 1 }, (_, e) => {
                    const lleno = lineas(hitoDe(e)?.recuerdo).length > 0;
                    return (
                      <Flex key={e} direction="column" align="center" w="68px" flexShrink={0}>
                        <Box
                          as="button"
                          type="button"
                          onClick={() => abrir(e)}
                          aria-label={tituloDe(e)}
                          position="relative"
                          w="100%"
                          h="40px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          role="group"
                          _focusVisible={{ outline: `2px solid ${T}`, outlineOffset: "2px", borderRadius: "8px" }}
                        >
                          <Box position="absolute" left={e === 0 ? "50%" : 0} right={e === edad ? "50%" : 0} top="50%" h="2px" bg={`${T}99`} />
                          <Box
                            position="relative"
                            w="22px"
                            h="22px"
                            borderRadius="full"
                            border={`2px solid ${T}`}
                            bg={lleno ? T : BEIGE}
                            transition="transform 0.25s cubic-bezier(0.22,1,0.36,1)"
                            _groupHover={{ transform: "scale(1.35)" }}
                          />
                        </Box>
                        <Text mt={2} fontSize="sm" fontWeight={lleno ? "700" : "500"} opacity={lleno ? 1 : 0.75}>
                          {rio.anioNacimiento !== null ? rio.anioNacimiento + e : e}
                        </Text>
                      </Flex>
                    );
                  })}
                </Flex>
              </Box>
            </Reveal>
          )}
        </Box>
      </Flex>
      <SiteFooter />

      <Modal isOpen={abierto !== null} onClose={cerrar} isCentered size="lg" scrollBehavior="inside">
        <ModalOverlay bg="rgba(59,36,24,0.45)" />
        <ModalContent bg={BEIGE} color={T} border={`1.5px solid ${T}`} borderRadius="3xl" boxShadow={glowHeader(T)} mx={4} fontFamily="'EB Garamond', serif">
          <ModalHeader fontSize={{ base: "2xl", md: "3xl" }} fontWeight="700" textAlign="center" pt={8} pb={3}>
            {abierto !== null && tituloDe(abierto)}
          </ModalHeader>
          <ModalCloseButton color={T} _focusVisible={focoBlanco} />
          <ModalBody pb={8}>
            <Divider borderColor={`${T}88`} mb={5} />
            <Textarea
              value={nuevo}
              onChange={(e) => setNuevo(e.target.value)}
              rows={3}
              placeholder={t("lineaVida.escribe")}
              bg="transparent"
              border={`1.5px solid ${T}66`}
              borderRadius="2xl"
              fontSize="lg"
              color={T}
              _placeholder={{ color: `${T}99`, fontStyle: "italic" }}
              _focus={{ borderColor: T, boxShadow: "none" }}
            />
            <Flex justify="flex-end" mt={3}>
              <Pildora onClick={anadir} disabled={guardando || !nuevo.trim()}>
                {guardando ? t("lineaVida.guardando") : t("lineaVida.anadir")}
              </Pildora>
            </Flex>
            {error && <Text mt={3} fontStyle="italic">{t("lineaVida.error")}</Text>}

            {abierto !== null && lineas(hitoDe(abierto)?.recuerdo).length > 0 && (
              <>
                <Divider borderColor={`${T}55`} my={5} />
                <Flex as="ul" direction="column" gap={3} listStyleType="none">
                  {lineas(hitoDe(abierto)?.recuerdo).map((l, i) => (
                    <Flex as="li" key={i} gap={3} align="baseline" fontSize="lg" lineHeight="1.5">
                      <Box flexShrink={0} w="7px" h="7px" borderRadius="full" bg={T} transform="translateY(-3px)" />
                      <Text>{l}</Text>
                    </Flex>
                  ))}
                </Flex>
              </>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

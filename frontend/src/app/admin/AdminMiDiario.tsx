import React, { useState } from "react";
import { Box, Flex, Text, Textarea } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { LifeLoading } from "../../components/global/LifeLoading";
import { LifeLoader } from "../../components/metodo/comicLoaders";
import { Reveal } from "../../components/global/Reveal";
import { useDiarioMaria, type EntradaMaria } from "../../components/global/DiarioMaria";
import { BotonPildora } from "./PildorasAdmin";
import { useAdminGuard } from "./useAdminGuard";

// El DIARIO de María: lo que apunta de sí misma. Solo lo ve ella (el servidor lo comprueba).
// Aquí se escribe (un folio grande arriba) y debajo se lee todo, de lo más reciente a lo más antiguo.
const TINTA = "#3B2418";
const PAPEL = "#FBF3E4";
const ORO = "#b08d3f";

const fechaLarga = (d: Date) => d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fechaYHora = (iso: string) => {
  try {
    const d = new Date(iso);
    return `${d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })} · ${d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
  } catch {
    return iso;
  }
};

/** Una entrada ya guardada: hoja de papel con la fecha arriba y el texto como se escribió. */
function Entrada({ e, onBorrar }: { e: EntradaMaria; onBorrar: (id: string) => void }) {
  return (
    <Box
      position="relative"
      px={{ base: 5, md: 8 }}
      py={{ base: 5, md: 6 }}
      bg={PAPEL}
      border={`1px solid ${TINTA}40`}
      borderRadius="2xl"
      boxShadow={`0 0 16px ${ORO}26, 0 0 40px ${ORO}14`}
    >
      <Flex justify="space-between" align="center" gap={3} mb={3} pb={3} borderBottom={`1px solid ${TINTA}26`}>
        <Text color={`${TINTA}b3`} fontSize={{ base: "sm", md: "md" }} fontStyle="italic" letterSpacing="0.04em" textTransform="capitalize">
          {fechaYHora(e.created_at)}
        </Text>
        <Box
          as="button"
          type="button"
          onClick={() => onBorrar(e.id)}
          flexShrink={0}
          w="28px"
          h="28px"
          borderRadius="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          color={`${TINTA}99`}
          lineHeight="1"
          transition="all 0.18s"
          _hover={{ color: "#b3261e", bg: `${TINTA}12` }}
          _focusVisible={{ outline: `2px solid ${TINTA}cc`, outlineOffset: "2px" }}
          aria-label="✕"
        >
          ✕
        </Box>
      </Flex>
      <Text color={TINTA} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.85" whiteSpace="pre-wrap" sx={{ overflowWrap: "anywhere" }}>
        {e.contenido}
      </Text>
    </Box>
  );
}

export default function AdminMiDiario() {
  const { verificando } = useAdminGuard();
  const { entradas, cargando, error, crear, borrar } = useDiarioMaria();
  const [texto, setTexto] = useState("");
  const [guardando, setGuardando] = useState(false);
  if (verificando) return <LifeLoading variant="private" />;

  const puede = !!texto.trim() && !guardando;
  const guardar = async () => {
    if (!puede) return;
    setGuardando(true);
    if (await crear(texto)) setTexto("");
    setGuardando(false);
  };

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />
      <Flex flex="1" justify="center" px={{ base: 4, md: 10 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 16 }}>
        <Box w="100%" maxW="820px">
          <Reveal direction="up" distance={18} duration={0.9}>
            <Text color={TINTA} fontSize={{ base: "3xl", md: "5xl" }} fontWeight="700" letterSpacing="0.08em" textTransform="uppercase"
                  lineHeight="1.1" textAlign="center">
              Diario
            </Text>
            <Text color={`${TINTA}b3`} fontSize={{ base: "md", md: "xl" }} fontStyle="italic" textAlign="center" textTransform="capitalize"
                  mt={2} mb={{ base: 6, md: 9 }}>
              {fechaLarga(new Date())}
            </Text>
          </Reveal>

          {/* El folio: aquí se escribe. Ctrl/Cmd + Intro guarda. */}
          <Reveal direction="up" distance={24} duration={1} delay={0.5}>
            <Box
              bg={PAPEL}
              border={`1px solid ${TINTA}55`}
              borderRadius="3xl"
              boxShadow={`0 0 22px ${ORO}33, 0 0 60px ${ORO}1a`}
              px={{ base: 5, md: 10 }}
              pt={{ base: 5, md: 7 }}
              pb={{ base: 4, md: 5 }}
            >
              <Textarea
                value={texto}
                onChange={(ev) => setTexto(ev.target.value)}
                onKeyDown={(ev) => { if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") guardar(); }}
                placeholder="Hoy he sentido…"
                variant="unstyled"
                color={TINTA}
                fontFamily="'EB Garamond', serif"
                fontSize={{ base: "lg", md: "2xl" }}
                lineHeight="1.9"
                minH={{ base: "220px", md: "300px" }}
                resize="none"
                px={0}
                _placeholder={{ color: `${TINTA}80`, fontStyle: "italic" }}
                // renglones finos como un cuaderno
                sx={{
                  backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.9em - 1px), ${TINTA}1f calc(1.9em - 1px), ${TINTA}1f 1.9em)`,
                  backgroundAttachment: "local",
                }}
              />
              {error && <Text color="#b3261e" fontSize="sm" fontStyle="italic" textAlign="center" mt={2}>{error}</Text>}
              <Flex justify="flex-end" mt={3}>
                <BotonPildora solido onClick={guardar} desactivado={!puede} ocupado={guardando}>
                  {guardando ? "Guardando…" : "Guardar"}
                </BotonPildora>
              </Flex>
            </Box>
          </Reveal>

          {/* Lo ya apuntado */}
          <Flex direction="column" gap={{ base: 5, md: 6 }} mt={{ base: 10, md: 14 }}>
            {cargando ? (
              <Flex justify="center" py={6}><LifeLoader size="48px" /></Flex>
            ) : entradas.length === 0 ? (
              <Text color={TINTA} fontSize="lg" fontStyle="italic" textAlign="center">Todavía no has apuntado nada.</Text>
            ) : (
              entradas.map((e) => (
                <Reveal key={e.id} inView direction="up" distance={22} duration={0.8}>
                  <Entrada e={e} onBorrar={borrar} />
                </Reveal>
              ))
            )}
          </Flex>
        </Box>
      </Flex>
      <SiteFooter />
    </Box>
  );
}

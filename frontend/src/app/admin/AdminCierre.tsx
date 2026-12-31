// ─────────────────────────────────────────────────────────────────────────────
// Panel del TEST DE CIERRE DE AÑO (/admin/cierre): las respuestas anónimas de /cierre-2026.
//
// Resumen por pregunta (cuántas personas eligieron cada opción, la media de las escalas, y lo
// escrito en las preguntas de texto) y descarga de todo en CSV. Las filas se guardan según la
// persona responde, así que también salen las que NO llegaron al final (con su marca).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { LifeLoading } from "../../components/global/LifeLoading";
import { LifeLoader } from "../../components/metodo/comicLoaders";
import { API_URL } from "../../GlobalVariables";
import { fechaDMA } from "../../utils/fechas";
import { useT, type ClaveTexto } from "../../i18n";
import { PREGUNTAS_CIERRE, type RespuestasCierre } from "../../data/cierre2026";
import { useAdminGuard, adminHeaders } from "./useAdminGuard";

interface Fila {
  id: string;
  respuestas: RespuestasCierre;
  completo: boolean;
  contacto?: string | null;
  idioma: string | null;
  created_at: string;
  updated_at: string;
}

const TINTA = "#3B2418";
const BOTON = {
  px: 5, py: 2, borderRadius: "full", border: `1.5px solid ${TINTA}`, color: TINTA, fontWeight: "600",
  fontSize: "sm", cursor: "pointer", transition: "all 0.2s", bg: "transparent",
  _hover: { bg: `${TINTA}14`, transform: "translateY(-2px)" },
  _focusVisible: { outline: `2px solid ${TINTA}cc`, outlineOffset: "2px" },
} as const;

export default function AdminCierre() {
  const { verificando } = useAdminGuard();
  const t = useT();
  const tx = (k: string) => t(k as ClaveTexto);

  const [filas, setFilas] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);
  const [soloCompletas, setSoloCompletas] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const r = await axios.get<Fila[]>(`${API_URL}/cierre/admin/todas`, { headers: adminHeaders() });
      setFilas(Array.isArray(r.data) ? r.data : []);
      setAviso(null);
    } catch {
      setFilas([]);
      setAviso("No se pudieron cargar las respuestas.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!verificando) cargar();
  }, [verificando, cargar]);

  const usadas = soloCompletas ? filas.filter((f) => f.completo) : filas;
  const completas = filas.filter((f) => f.completo).length;

  const legible = (p: (typeof PREGUNTAS_CIERRE)[number], v: string) => tx(`cierre.p.${p.id}.o.${v}`);
  const conContacto = usadas.filter((f) => (f.contacto ?? "").trim() !== "");

  const descargarCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const cab = ["fecha", "completo", "idioma", "contacto", ...PREGUNTAS_CIERRE.map((p) => p.id)];
    const lineas = usadas.map((f) => [
      f.created_at,
      f.completo ? "si" : "no",
      f.idioma ?? "",
      f.contacto ?? "",
      ...PREGUNTAS_CIERRE.map((p) => {
        const r = f.respuestas?.[p.id];
        if (r === undefined) return "";
        return (Array.isArray(r) ? r : [r]).map((v) => legible(p, v)).join(" | ");
      }),
    ].map(esc).join(","));
    // BOM para que Excel abra bien las tildes.
    const csv = "\uFEFF" + [cab.map(esc).join(","), ...lineas].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cierre-2026.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Los contactos (correo, teléfono o Instagram) de quien quiere que María le escriba, en un .txt:
  // uno por línea, con la fecha. Sale de la base de datos (siempre al día), no de un fichero del servidor.
  const descargarContactos = () => {
    const todos = filas.filter((f) => (f.contacto ?? "").trim() !== "");
    const lineas = todos.map((f) => `${(f.contacto ?? "").trim().replace(/\s*\n\s*/g, " / ")}  —  ${fechaDMA(f.created_at) ?? ""}`);
    const url = URL.createObjectURL(new Blob(["\uFEFF" + lineas.join("\n") + "\n"], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "cierre-2026-contactos.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (verificando) return <LifeLoading variant="private" />;

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 5, md: 10 }} py={{ base: 8, md: 12 }}>
        <Box w="100%" maxW="820px">
          <Text color={TINTA} fontSize={{ base: "2xl", md: "3xl" }} fontWeight="700" letterSpacing="0.06em" textTransform="uppercase" textAlign="center">
            Cierre de año · ¿Cómo estás de verdad?
          </Text>
          <Text color={`${TINTA}cc`} fontSize={{ base: "sm", md: "md" }} fontStyle="italic" textAlign="center" mt={2} mb={{ base: 6, md: 8 }}>
            Respuestas anónimas del test /cierre-2026. Se guardan según se responde: algunas personas no llegaron al final.
          </Text>

          <Flex justify="space-between" align="center" gap={3} wrap="wrap" mb={5}>
            <Text color={`${TINTA}cc`} fontSize="sm">
              {filas.length} {filas.length === 1 ? "persona" : "personas"} · {completas} {completas === 1 ? "terminó" : "terminaron"}
            </Text>
            <Flex gap={3} wrap="wrap">
              <Box as="button" type="button" {...BOTON} onClick={() => setSoloCompletas((v) => !v)}
                   bg={soloCompletas ? `${TINTA}1f` : "transparent"} aria-pressed={soloCompletas}>
                Solo las que terminaron
              </Box>
              <Box as="button" type="button" {...BOTON} onClick={descargarContactos}>Descargar contactos (.txt)</Box>
              <Box as="button" type="button" {...BOTON} onClick={descargarCsv}>Descargar CSV</Box>
            </Flex>
          </Flex>

          {aviso && <Text color="#b3261e" fontSize="sm" fontStyle="italic" textAlign="center" mb={4}>{aviso}</Text>}

          {cargando ? (
            <Flex justify="center" py={10}><LifeLoader /></Flex>
          ) : usadas.length === 0 ? (
            <Text color={`${TINTA}b3`} textAlign="center" fontStyle="italic" py={8}>Todavía no hay respuestas.</Text>
          ) : (
            <Flex direction="column" gap={4}>
              {conContacto.length > 0 && (
                <Box borderRadius="2xl" bg={`${TINTA}12`} border={`1.5px solid ${TINTA}`} px={{ base: 4, md: 6 }} py={{ base: 4, md: 5 }}>
                  <Text color={TINTA} fontWeight="700" fontSize={{ base: "md", md: "lg" }}>Quieren que las contactes</Text>
                  <Text color={`${TINTA}99`} fontSize="sm" mb={3}>
                    {conContacto.length} {conContacto.length === 1 ? "persona ha dejado" : "personas han dejado"} su contacto (también te llega un correo cuando alguien lo deja).
                  </Text>
                  <Flex direction="column" gap={2}>
                    {conContacto.map((f) => (
                      <Flex key={f.id} justify="space-between" gap={3} color={TINTA}>
                        <Text fontWeight="600" whiteSpace="pre-wrap" wordBreak="break-word">{f.contacto}</Text>
                        <Text fontSize="sm" opacity={0.7} flexShrink={0}>{fechaDMA(f.created_at) ?? ""}</Text>
                      </Flex>
                    ))}
                  </Flex>
                </Box>
              )}
              {PREGUNTAS_CIERRE.map((p) => {
                const todas = usadas.map((f) => f.respuestas?.[p.id]).filter((v): v is string => typeof v === "string");
                return (
                  <Box key={p.id} borderRadius="2xl" border={`1.5px solid ${TINTA}55`} px={{ base: 4, md: 6 }} py={{ base: 4, md: 5 }}>
                    <Text color={TINTA} fontWeight="700" fontSize={{ base: "md", md: "lg" }}>{tx(`cierre.p.${p.id}.q`)}</Text>
                    <Text color={`${TINTA}99`} fontSize="sm" mb={3}>{todas.length} {todas.length === 1 ? "respuesta" : "respuestas"}</Text>

                    <Flex direction="column" gap={1}>
                      {p.opciones.map((o) => {
                        const n = todas.filter((v) => v === o).length;
                        const pct = todas.length ? Math.round((n / todas.length) * 100) : 0;
                        return (
                          <Flex key={o} align="center" gap={3} color={TINTA}>
                            <Text w={{ base: "150px", md: "300px" }} fontSize="sm" flexShrink={0} noOfLines={2}>{tx(`cierre.p.${p.id}.o.${o}`)}</Text>
                            <Box flex="1" h="8px" borderRadius="full" bg={`${TINTA}1a`} overflow="hidden">
                              <Box h="100%" w={`${pct}%`} bg={TINTA} borderRadius="full" />
                            </Box>
                            <Text w="64px" fontSize="sm" textAlign="right" flexShrink={0}>{n} · {pct}%</Text>
                          </Flex>
                        );
                      })}
                    </Flex>
                  </Box>
                );
              })}
              <Text color={`${TINTA}80`} fontSize="xs" textAlign="center" mt={2}>
                Última actualización de una fila: {fechaDMA(usadas[0]?.updated_at) ?? ""}
              </Text>
            </Flex>
          )}
        </Box>
      </Flex>

      <SiteFooter />
    </Box>
  );
}

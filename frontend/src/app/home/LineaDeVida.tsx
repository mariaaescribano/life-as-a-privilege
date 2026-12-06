// «TU LÍNEA DE VIDA» — el río. Página propia de la persona asesorada (no es el paso «Línea de Vida» de Psicología):
// un río que nace el día que llegó y corre hasta hoy; cada año es una columna y en ella se deja una piedra.
// La altura de la piedra es cómo fue ese momento; el río se ensancha donde hay más escrito.
// La EDAD (cuántos años tiene el río) y las mareas (franjas teñidas) las fija solo María.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, useReducedMotion } from "framer-motion";
import { Box, Flex, Input, Text, Textarea } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { Reveal } from "../../components/global/Reveal";
import { BotonPaso } from "../../components/metodo/BotonPaso";
import { glowHeader } from "../../components/metodo/FotoBox";
import { focoBlanco } from "../../components/global/foco";
import { LifeLoading } from "../../components/global/LifeLoading";
import { API_URL, FONDO_PAGINA_BEIGE as BEIGE, FONDO_PAGINA_TURQUESA as T, neuropsicologiaNom } from "../../GlobalVariables";
import { useT, type ClaveTexto } from "../../i18n";

type Tipo = "recuerdo" | "cambio" | "semilla";
interface Hito { edad: number; tipo: Tipo; recuerdo: string; sintio: string; con_quien: string; tono: number }
interface Marea { id: string; desde: number; hasta: number; nota: string }
interface Rio { edad: number | null; hitos: Hito[]; mareas: Marea[]; esMaria?: boolean; sinTabla?: boolean }

const ALTO = 360;
const MITAD = ALTO / 2;
const AMPLITUD = 62;
const MARGEN = 56;
const TIPOS: Tipo[] = ["recuerdo", "cambio", "semilla"];

/** Qué se le pregunta a cada edad. */
const etapaDe = (edad: number): ClaveTexto =>
  (edad <= 2 ? "lineaVida.etapa.bebe"
  : edad <= 5 ? "lineaVida.etapa.infancia"
  : edad <= 11 ? "lineaVida.etapa.escuela"
  : edad <= 17 ? "lineaVida.etapa.adolescencia"
  : edad <= 29 ? "lineaVida.etapa.juventud"
  : edad <= 44 ? "lineaVida.etapa.adulta"
  : edad <= 64 ? "lineaVida.etapa.madurez"
  : "lineaVida.etapa.mayor") as ClaveTexto;

/** Curva suave de izquierda a derecha por los puntos dados (tangentes horizontales). */
const curva = (p: [number, number][]) =>
  p.reduce((d, [x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = p[i - 1];
    const m = (x - px) / 2;
    return `${d} C ${px + m} ${py}, ${x - m} ${y}, ${x} ${y}`;
  }, "");

const Piedra = ({ tipo, cx, cy, activa }: { tipo: Tipo; cx: number; cy: number; activa: boolean }) => {
  const props = { fill: BEIGE, stroke: T, strokeWidth: activa ? 3 : 2 };
  const grande = activa ? 1.25 : 1;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${grande})`} style={{ transition: "transform .25s ease" }}>
      {tipo === "recuerdo" && <circle r={11} {...props} />}
      {tipo === "cambio" && <rect x={-10} y={-10} width={20} height={20} transform="rotate(45)" {...props} />}
      {tipo === "semilla" && <ellipse rx={7} ry={12} transform="rotate(25)" {...props} />}
    </g>
  );
};

const Pildora = ({ children, onClick, activa, disabled, titulo }: { children: React.ReactNode; onClick: () => void; activa?: boolean; disabled?: boolean; titulo?: string }) => (
  <Box
    as="button"
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={titulo}
    px={4}
    py="6px"
    borderRadius="full"
    border={`1.5px solid ${T}`}
    bg={activa ? T : "transparent"}
    color={activa ? BEIGE : T}
    fontSize="md"
    fontWeight="600"
    opacity={disabled ? 0.5 : 1}
    boxShadow={glowHeader(T)}
    _focusVisible={focoBlanco}
    transition="background 0.2s, color 0.2s"
  >
    {children}
  </Box>
);

export default function LineaDeVida() {
  const t = useT();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const userId = localStorage.getItem("userId") ?? "";
  const [rio, setRio] = useState<Rio | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [pajaro, setPajaro] = useState(false);
  const [ancho, setAncho] = useState(900);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    axios.get<Rio>(`${API_URL}/linea-vida/${userId}`).then((r) => { if (vivo) setRio(r.data); })
      .catch(() => { if (vivo) setRio({ edad: null, hitos: [], mareas: [] }); });
    return () => { vivo = false; };
  }, [userId]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAncho(el.clientWidth));
    ro.observe(el);
    setAncho(el.clientWidth);
    return () => ro.disconnect();
  }, [rio?.edad]);

  const edad = rio?.edad ?? null;
  const n = (edad ?? 0) + 1;
  const col = pajaro ? Math.max(14, (ancho - MARGEN * 2) / n) : 112;
  const W = MARGEN * 2 + n * col;
  const hitoDe = useMemo(() => new Map((rio?.hitos ?? []).map((h) => [h.edad, h])), [rio?.hitos]);

  // El río: centro y grosor por año; en los años con piedra se ensancha y se desvía según el tono.
  const geom = useMemo(() => {
    if (edad === null) return null;
    const centro = (i: number) => MARGEN + i * col + col / 2;
    const pts: { x: number; y: number; w: number }[] = [{ x: 0, y: MITAD, w: 8 }];
    for (let i = 0; i < n; i++) {
      const h = hitoDe.get(i);
      pts.push({ x: centro(i), y: MITAD - (h ? h.tono * (AMPLITUD / 2) : 0), w: h ? 58 : 30 });
    }
    pts.push({ x: W, y: MITAD, w: 46 });
    const arriba = pts.map((p) => [p.x, p.y - p.w / 2] as [number, number]);
    const abajo = pts.map((p) => [p.x, p.y + p.w / 2] as [number, number]).reverse();
    const d = `${curva(arriba)} L ${abajo[0][0]} ${abajo[0][1]} ${curva(abajo).replace(/^M [\d.-]+ [\d.-]+/, "")} Z`;
    return { d, centro, y: (i: number) => pts[i + 1].y };
  }, [edad, n, col, W, hitoDe]);

  const actualizar = useCallback((fn: (r: Rio) => Rio) => setRio((r) => (r ? fn(r) : r)), []);

  if (!rio) return <LifeLoading />;

  const etiquetaAnio = (i: number) => (i === 0 ? t("lineaVida.anio0") : i === 1 ? t("lineaVida.anio1") : t("lineaVida.anio", { n: i }));

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg={BEIGE} fontFamily="'EB Garamond', serif" color={T}>
      <SiteHeader variant="private" />
      <Flex flex="1" direction="column" align="center" px={{ base: 4, md: 10 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}>
        <Box w="100%" maxW="1180px">
          <Reveal direction="up" distance={20} duration={0.9}>
            <Text as="h1" textAlign="center" fontSize={{ base: "3xl", md: "5xl" }} fontWeight="700" letterSpacing="0.1em" textTransform="uppercase">
              {t("lineaVida.titulo")}
            </Text>
            <Text textAlign="center" fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" lineHeight="1.5" maxW="760px" mx="auto" mt={4}>
              {t("lineaVida.intro")}
            </Text>
          </Reveal>

          {edad === null || !geom ? (
            <Text textAlign="center" fontSize={{ base: "lg", md: "xl" }} mt={14}>
              {rio.sinTabla ? t("lineaVida.sinTabla") : rio.esMaria ? t("lineaVida.sinCrearMaria") : t("lineaVida.sinCrear")}
            </Text>
          ) : (
            <>
              <Flex justify="center" mt={8}>
                <Pildora onClick={() => setPajaro((v) => !v)}>{pajaro ? t("lineaVida.vistaRio") : t("lineaVida.vistaPajaro")}</Pildora>
              </Flex>

              <Reveal direction="up" distance={26} duration={1} delay={0.3}>
                <Box
                  position="relative"
                  mt={6}
                  borderRadius="3xl"
                  overflow="hidden"
                  border={`1.5px solid ${T}`}
                  boxShadow={glowHeader(T)}
                  bgImage="url('/img/fondos/psciologia-marmol.webp')"
                  bgSize="cover"
                  bgPosition="center"
                >
                  <Box ref={caja} overflowX={pajaro ? "hidden" : "auto"} overflowY="hidden" py={4}>
                    <svg width={W} height={ALTO + 44} viewBox={`0 0 ${W} ${ALTO + 44}`} style={{ display: "block" }} role="group" aria-label={t("lineaVida.titulo")}>
                      <defs>
                        <clipPath id="rio-entra">
                          <motion.rect x={0} y={0} height={ALTO + 44} initial={{ width: reduce ? W : 0 }} animate={{ width: W }} transition={{ duration: reduce ? 0 : 2.2, ease: "easeInOut" }} />
                        </clipPath>
                      </defs>

                      {/* Mareas (las marca María): franjas teñidas detrás del río. */}
                      {rio.mareas.map((m) => (
                        <g key={m.id}>
                          <rect x={MARGEN + m.desde * col} y={0} width={(m.hasta - m.desde + 1) * col} height={ALTO} fill={`${T}18`} stroke={`${T}55`} strokeDasharray="5 5" />
                          {!pajaro && m.nota && (
                            <text x={MARGEN + m.desde * col + 10} y={22} fontSize={15} fontStyle="italic" fill={T}>{m.nota.length > 40 ? `${m.nota.slice(0, 40)}…` : m.nota}</text>
                          )}
                        </g>
                      ))}

                      <g clipPath="url(#rio-entra)">
                        <path d={geom.d} fill={`${T}2e`} stroke={T} strokeWidth={1.5} strokeLinejoin="round" />
                        {/* Orillas: una marca por año. */}
                        {Array.from({ length: n }, (_, i) => (
                          <g key={i}>
                            {!hitoDe.get(i) && <circle cx={geom.centro(i)} cy={geom.y(i)} r={pajaro ? 2 : 3} fill={T} opacity={0.5} />}
                            {hitoDe.get(i) && <Piedra tipo={hitoDe.get(i)!.tipo} cx={geom.centro(i)} cy={geom.y(i)} activa={sel === i} />}
                          </g>
                        ))}
                      </g>

                      {/* Años: etiqueta y zona pulsable (con teclado también). */}
                      {Array.from({ length: n }, (_, i) => (
                        <g key={`a${i}`}>
                          {(!pajaro || i % 5 === 0 || i === n - 1) && (
                            <text x={geom.centro(i)} y={ALTO + 26} textAnchor="middle" fontSize={pajaro ? 13 : 15} fontWeight={sel === i ? 700 : 400} fill={T}>
                              {i === 0 && !pajaro ? t("lineaVida.nacimiento") : i === n - 1 && !pajaro ? t("lineaVida.hoy") : pajaro ? i : etiquetaAnio(i)}
                            </text>
                          )}
                          <rect
                            x={MARGEN + i * col} y={0} width={col} height={ALTO + 44} fill="transparent" style={{ cursor: "pointer", outline: "none" }}
                            role="button" tabIndex={0} aria-label={etiquetaAnio(i)}
                            onClick={() => setSel(i)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(i); } }}
                          />
                        </g>
                      ))}
                    </svg>
                  </Box>
                </Box>
              </Reveal>

              {sel === null ? (
                <Text textAlign="center" fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" mt={8}>{t("lineaVida.elige")}</Text>
              ) : (
                <Ficha key={sel} userId={userId} edad={sel} hito={hitoDe.get(sel)} titulo={sel === 0 ? t("lineaVida.fichaTitulo0") : sel === 1 ? t("lineaVida.fichaTitulo1") : t("lineaVida.fichaTitulo", { n: sel })}
                  onGuardado={(h) => actualizar((r) => ({ ...r, hitos: [...r.hitos.filter((x) => x.edad !== h.edad), h].sort((a, b) => a.edad - b.edad) }))}
                  onQuitado={() => actualizar((r) => ({ ...r, hitos: r.hitos.filter((x) => x.edad !== sel) }))} />
              )}

              {rio.esMaria && (
                <Mareas userId={userId} maxEdad={edad} mareas={rio.mareas}
                  onCambia={(m) => actualizar((r) => ({ ...r, mareas: m }))} />
              )}
            </>
          )}

          <Box mt={10}>
            <BotonPaso direction="prev" label={t("lineaVida.volver")} onClick={() => navigate("/home")} nom={neuropsicologiaNom} color={T} bg={BEIGE} />
          </Box>
        </Box>
      </Flex>
      <SiteFooter />
    </Box>
  );
}

/** La piedra de un año: tipo, tono y tres textos. Se guarda sola. */
function Ficha({ userId, edad, hito, titulo, onGuardado, onQuitado }: {
  userId: string; edad: number; hito?: Hito; titulo: string; onGuardado: (h: Hito) => void; onQuitado: () => void;
}) {
  const t = useT();
  const [d, setD] = useState<Hito>(hito ?? { edad, tipo: "recuerdo", recuerdo: "", sintio: "", con_quien: "", tono: 0 });
  const [estado, setEstado] = useState<"" | "guardando" | "guardado" | "error">("");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimo = useRef(d);

  const guardar = useCallback(async (h: Hito) => {
    setEstado("guardando");
    try {
      await axios.put(`${API_URL}/linea-vida/${userId}/hito`, h);
      onGuardado(h);
      setEstado("guardado");
    } catch { setEstado("error"); }
  }, [userId, onGuardado]);

  // Al salir de la ficha (otro año) se guarda lo pendiente.
  useEffect(() => () => {
    if (temporizador.current) { clearTimeout(temporizador.current); void guardar(ultimo.current); }
  }, [guardar]);

  const cambiar = (parte: Partial<Hito>) => {
    const nuevo = { ...d, ...parte };
    setD(nuevo);
    ultimo.current = nuevo;
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => { temporizador.current = null; void guardar(nuevo); }, 800);
  };

  const quitar = async () => {
    if (temporizador.current) { clearTimeout(temporizador.current); temporizador.current = null; }
    try { await axios.delete(`${API_URL}/linea-vida/${userId}/hito/${edad}`); onQuitado(); } catch { setEstado("error"); }
  };

  const campo = { bg: "transparent", border: `1.5px solid ${T}66`, borderRadius: "2xl", fontSize: "lg", color: T, _focus: { borderColor: T, boxShadow: "none" } };
  const etiqueta = (k: ClaveTexto) => <Text fontSize="md" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase" mb={2}>{t(k)}</Text>;

  return (
    <Reveal direction="up" distance={18} duration={0.7}>
      <Box mt={8} p={{ base: 5, md: 8 }} borderRadius="3xl" border={`1.5px solid ${T}`} boxShadow={glowHeader(T)}>
        <Flex justify="space-between" align="baseline" gap={4} wrap="wrap">
          <Text as="h2" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="700">{titulo}</Text>
          <Text fontSize="md" fontStyle="italic" opacity={0.8} aria-live="polite">
            {estado === "guardando" ? t("lineaVida.guardando") : estado === "guardado" ? t("lineaVida.guardado") : estado === "error" ? t("lineaVida.error") : ""}
          </Text>
        </Flex>
        <Text fontSize={{ base: "lg", md: "xl" }} fontStyle="italic" lineHeight="1.5" mt={2} mb={6}>{t(etapaDe(edad))}</Text>

        <Flex gap={6} direction={{ base: "column", md: "row" }} mb={6}>
          <Box>
            {etiqueta("lineaVida.tipo")}
            <Flex gap={2} wrap="wrap">
              {TIPOS.map((k) => <Pildora key={k} activa={d.tipo === k} onClick={() => cambiar({ tipo: k })}>{t(`lineaVida.tipo.${k}` as ClaveTexto)}</Pildora>)}
            </Flex>
          </Box>
          <Box>
            {etiqueta("lineaVida.tono")}
            <Flex gap={2} wrap="wrap">
              {[-2, -1, 0, 1, 2].map((k) => <Pildora key={k} activa={d.tono === k} onClick={() => cambiar({ tono: k })}>{t(`lineaVida.tono.${k}` as ClaveTexto)}</Pildora>)}
            </Flex>
          </Box>
        </Flex>

        <Box mb={5}>{etiqueta("lineaVida.campo.recuerdo")}<Textarea rows={4} value={d.recuerdo} onChange={(e) => cambiar({ recuerdo: e.target.value })} {...campo} /></Box>
        <Box mb={5}>{etiqueta("lineaVida.campo.sintio")}<Textarea rows={3} value={d.sintio} onChange={(e) => cambiar({ sintio: e.target.value })} {...campo} /></Box>
        <Box mb={6}>{etiqueta("lineaVida.campo.con")}<Input value={d.con_quien} onChange={(e) => cambiar({ con_quien: e.target.value })} h="52px" {...campo} /></Box>

        {hito && <Pildora onClick={quitar}>{t("lineaVida.quitar")}</Pildora>}
      </Box>
    </Reveal>
  );
}

/** Solo María: marcar y quitar mareas. */
function Mareas({ userId, maxEdad, mareas, onCambia }: { userId: string; maxEdad: number; mareas: Marea[]; onCambia: (m: Marea[]) => void }) {
  const t = useT();
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [nota, setNota] = useState("");
  const [error, setError] = useState(false);
  const campo = { bg: "transparent", border: `1.5px solid ${T}66`, borderRadius: "full", h: "46px", color: T, _focus: { borderColor: T, boxShadow: "none" } };

  const marcar = async () => {
    setError(false);
    try {
      const r = await axios.post<Marea>(`${API_URL}/linea-vida/${userId}/marea`, { desde: Number(desde), hasta: Number(hasta), nota });
      onCambia([...mareas, r.data].sort((a, b) => a.desde - b.desde));
      setDesde(""); setHasta(""); setNota("");
    } catch { setError(true); }
  };
  const quitar = async (id: string) => {
    try { await axios.delete(`${API_URL}/linea-vida/${userId}/marea/${id}`); onCambia(mareas.filter((m) => m.id !== id)); } catch { setError(true); }
  };

  return (
    <Box mt={10} p={{ base: 5, md: 8 }} borderRadius="3xl" border={`1.5px solid ${T}`} boxShadow={glowHeader(T)}>
      <Text as="h2" fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" letterSpacing="0.1em" textTransform="uppercase">{t("lineaVida.maria.titulo")}</Text>
      <Text fontSize="lg" fontStyle="italic" mt={2} mb={5}>{t("lineaVida.maria.ayuda")}</Text>
      {mareas.length === 0 ? <Text mb={5}>{t("lineaVida.maria.sin")}</Text> : (
        <Flex direction="column" gap={2} mb={5}>
          {mareas.map((m) => (
            <Flex key={m.id} align="center" justify="space-between" gap={3} wrap="wrap">
              <Text fontSize="lg">{m.desde}–{m.hasta}{m.nota ? ` · ${m.nota}` : ""}</Text>
              <Pildora onClick={() => quitar(m.id)}>{t("lineaVida.maria.quitar")}</Pildora>
            </Flex>
          ))}
        </Flex>
      )}
      <Flex gap={3} wrap="wrap" align="center">
        <Input type="number" min={0} max={maxEdad} value={desde} onChange={(e) => setDesde(e.target.value)} placeholder={t("lineaVida.maria.desde")} aria-label={t("lineaVida.maria.desde")} w="150px" {...campo} />
        <Input type="number" min={0} max={maxEdad} value={hasta} onChange={(e) => setHasta(e.target.value)} placeholder={t("lineaVida.maria.hasta")} aria-label={t("lineaVida.maria.hasta")} w="150px" {...campo} />
        <Input value={nota} onChange={(e) => setNota(e.target.value)} placeholder={t("lineaVida.maria.nota")} aria-label={t("lineaVida.maria.nota")} flex="1" minW="200px" {...campo} />
        <Pildora disabled={desde === "" || hasta === ""} onClick={marcar}>{t("lineaVida.maria.marcar")}</Pildora>
      </Flex>
      {error && <Text mt={3}>{t("lineaVida.error")}</Text>}
    </Box>
  );
}

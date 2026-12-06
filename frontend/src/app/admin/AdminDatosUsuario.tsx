// Los DATOS de una persona asesorada (/admin/asesorias/:userId/datos): los
// personales y generales, con los de nacimiento de la carta astral, el estado de
// su cuenta y, al final, eliminarla. María los escribe y los edita aquí; la
// persona los ve en «Mi cuenta» pero no puede modificarlos.
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Box, Flex, Grid, Input, Text } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { LifeLoading } from "../../components/global/LifeLoading";
import { CorreoEditable } from "../../components/admin/CorreoEditable";
import { Reveal } from "../../components/global/Reveal";
import { sombraTexto } from "../../components/global/disciplinaSombras";
import { API_URL, astrologiaBg, astrologiaNom, astrologiaTxt } from "../../GlobalVariables";
import { dmaAIso, fechaDMA, mascaraDMA } from "../../utils/fechas";
import { useT } from "../../i18n";
import { adminHeaders, useAdminGuard } from "./useAdminGuard";
import { BotonPildora, MandalaTurquesa } from "./PildorasAdmin";

interface Persona {
  id: string;
  name: string;
  email: string;
  telefono?: string | null;
  fecha_nacimiento?: string | null;
  created_at?: string | null;
  /** false = aún no ha elegido contraseña (cuenta sin activar). */
  email_confirmado?: boolean;
  acceso_libre?: boolean;
  /** `<disciplina>_suscrito` y `<disciplina>_fecha_compra`: qué tiene abierto. */
  [flag: string]: any;
}

/** Lo que guarda la carta astral de la persona (puede no haberla empezado). */
interface NacimientoCarta {
  fecha_nacimiento?: string | null;
  hora_nacimiento?: string | null;
  lugar?: string | null;
  region?: string | null;
  pais?: string | null;
}

/** Teléfono con prefijo de país: «+34 600 11 22 33» (el + y entre 6 y 15 cifras). */
const telefonoConPrefijo = (t: string) => /^\+\d{6,15}$/.test(t.replace(/[\s().-]/g, ""));

// ── Cómo se ve: dos materiales, como en el resto de la web ─────────────────────
//   · el MÁRMOL crema (con sus vetas doradas) para los datos y la activación, con
//     la letra en turquesa oscuro, igual que los correos;
//   · el CIELO estrellado de Astrología para la carta astral;
//   · el vidrio turquesa de siempre para eliminar, que es lo serio y va callado.
// Las fotos van a resolución completa, sin velo ni desenfoque.
const TINTA = "#3B2418";
const MARMOL = "none /* MÁRMOL QUITADO 2026-11-27: antes url('/img/fondos/marmol-bandas.webp') */";
const CIELO = "url('/img/astrologia/space.webp')";

const CAJA_BASE = {
  position: "relative",
  px: { base: 5, md: 9 },
  py: { base: 6, md: 8 },
  borderRadius: "28px",
  overflow: "hidden",
} as const;

const CAJA_MARMOL = {
  ...CAJA_BASE,
  bgColor: "#efe5cf",
  bgImage: MARMOL,
  bgSize: "cover",
  bgPosition: "center",
  color: TINTA,
  border: `1.5px solid ${TINTA}`,
  boxShadow: "0 0 18px #b08d3f44, 0 0 40px #b08d3f22",
} as const;

const CAJA_CIELO = {
  ...CAJA_BASE,
  bgColor: "#050a1c",
  bgImage: CIELO,
  bgSize: "cover",
  bgPosition: "center",
  color: "white",
  border: `1px solid ${astrologiaTxt}77`,
  boxShadow: `0 0 30px ${astrologiaTxt}55, 0 0 70px ${astrologiaTxt}22`,
} as const;

const CAJA_VIDRIO = {
  ...CAJA_BASE,
  bg: "transparent",
  color: "#3B2418",
  border: "1.5px solid #b3261e",
} as const;

/** Un campo que se escribe, sobre el mármol. */
const ESTILO_CAMPO = {
  h: "50px",
  fontSize: "lg",
  bg: "#F7EBD9",
  border: "1.5px solid #3B241866",
  color: TINTA,
  borderRadius: "full",
  px: 5,
  fontFamily: "'EB Garamond', serif",
  _placeholder: { color: "#3B24188c" },
  _hover: { borderColor: "#3B2418aa" },
  _focus: { borderColor: "#3B2418", boxShadow: "none", outline: "none" },
  _focusVisible: { borderColor: "#3B2418", boxShadow: "none", outline: "none" },
} as const;

/** El campo de confirmar el borrado, sobre el vidrio. */
const ESTILO_CAMPO_VIDRIO = {
  h: "50px",
  fontSize: "md",
  bg: "#F7EBD9",
  border: "1.5px solid #3B241866",
  color: "#3B2418",
  borderRadius: "full",
  px: 5,
  fontFamily: "'EB Garamond', serif",
  _placeholder: { color: "#3B24188c" },
  _hover: { borderColor: "#3B2418aa" },
  _focus: { borderColor: "#3B2418", boxShadow: "none", outline: "none" },
  _focusVisible: { borderColor: "#3B2418", boxShadow: "none", outline: "none" },
} as const;

/** Botón en píldora para las cajas de mármol: turquesa oscuro, o solo el contorno. */
function PildoraMarmol({ children, onClick, contorno, off, titulo }: {
  children: React.ReactNode;
  onClick: () => void;
  contorno?: boolean;
  off?: boolean;
  titulo?: string;
}) {
  return (
    <Box
      as="button"
      type="button"
      onClick={off ? undefined : onClick}
      title={titulo}
      px={7}
      py="10px"
      borderRadius="full"
      border={`1.5px solid ${TINTA}`}
      bg={contorno ? "transparent" : TINTA}
      color={contorno ? TINTA : "#F0DCC0"}
      fontWeight="700"
      fontSize="md"
      letterSpacing="0.05em"
      cursor={off ? "not-allowed" : "pointer"}
      opacity={off ? 0.5 : 1}
      transition="all 0.2s ease"
      _hover={off ? undefined : { transform: "translateY(-1px)", bg: contorno ? "#3B241814" : "#2a1810" }}
      _focusVisible={{ outline: `2px solid ${TINTA}`, outlineOffset: "2px" }}
    >
      {children}
    </Box>
  );
}

export default function AdminDatosUsuario() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const { verificando } = useAdminGuard();
  const t = useT();
  // Línea de vida (el río): la edad la fija María; el río tiene un año por cada edad.
  const [edadRio, setEdadRio] = useState("");
  const [edadRioGuardada, setEdadRioGuardada] = useState<number | null>(null);
  const [guardandoRio, setGuardandoRio] = useState(false);

  const [persona, setPersona] = useState<Persona | null>(null);
  const [carta, setCarta] = useState<NacimientoCarta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  // Los campos editables (la fecha se escribe día/mes/año).
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [nacimiento, setNacimiento] = useState("");
  const [guardando, setGuardando] = useState(false);
  // Los de nacimiento de la carta astral (se guardan aparte, con su propio botón).
  const [cFecha, setCFecha] = useState("");
  const [cHora, setCHora] = useState("");
  const [cLugar, setCLugar] = useState("");
  const [cRegion, setCRegion] = useState("");
  const [cPais, setCPais] = useState("");
  const [guardandoCarta, setGuardandoCarta] = useState(false);
  // Eliminar: primero se abre el bloque, luego hay que teclear el email de la cuenta.
  const [eliminando, setEliminando] = useState(false);
  const [emailConfirma, setEmailConfirma] = useState("");

  const cargar = useCallback(async () => {
    try {
      const [todos, cartaRes] = await Promise.all([
        axios.get<Persona[]>(`${API_URL}/user/admin/todos`, { headers: adminHeaders() }),
        axios.get<NacimientoCarta | null>(`${API_URL}/metodo-astrologia/${userId}`, { headers: adminHeaders() })
          .catch(() => ({ data: null })),
      ]);
      const p = (todos.data ?? []).find((u) => u.id === userId) ?? null;
      setPersona(p);
      setCarta(cartaRes.data ?? null);
      axios.get<{ edad: number | null }>(`${API_URL}/linea-vida/${userId}`, { headers: adminHeaders() })
        .then((r) => { setEdadRioGuardada(r.data.edad); setEdadRio(r.data.edad === null ? "" : String(r.data.edad)); })
        .catch(() => { /* sin tabla todavía: se queda vacío */ });
      setNombre(p?.name ?? "");
      setTelefono(p?.telefono ?? "");
      setNacimiento(fechaDMA(p?.fecha_nacimiento) ?? "");
      const c = cartaRes.data;
      setCFecha(fechaDMA(c?.fecha_nacimiento) ?? "");
      setCHora(c?.hora_nacimiento ? c.hora_nacimiento.slice(0, 5) : "");
      setCLugar(c?.lugar ?? "");
      setCRegion(c?.region ?? "");
      setCPais(c?.pais ?? "");
    } catch {
      setPersona(null);
      setAviso("No se pudo cargar la cuenta.");
    } finally {
      setCargando(false);
    }
  }, [userId]);

  useEffect(() => {
    if (verificando) return;
    cargar();
  }, [verificando, cargar]);

  const sinCambios = !!persona
    && nombre.trim() === persona.name
    && telefono.trim() === (persona.telefono ?? "")
    && nacimiento.trim() === (fechaDMA(persona.fecha_nacimiento) ?? "");

  const guardar = async () => {
    if (!persona || guardando || sinCambios) return;
    if (!nombre.trim()) { setAviso("El nombre no puede quedar vacío."); return; }
    if (telefono.trim() && !telefonoConPrefijo(telefono)) {
      setAviso("El teléfono tiene que llevar el prefijo del país, por ejemplo +34 600 11 22 33.");
      return;
    }
    const iso = nacimiento.trim() ? dmaAIso(nacimiento) : null;
    if (nacimiento.trim() && iso === null) {
      setAviso("La fecha de nacimiento tiene que ser día/mes/año, por ejemplo 17/05/1990.");
      return;
    }
    setGuardando(true);
    setAviso(null);
    try {
      await axios.patch(
        `${API_URL}/user/${persona.id}`,
        { name: nombre.trim(), telefono: telefono.trim(), fecha_nacimiento: iso },
        { headers: adminHeaders() },
      );
      await cargar();
      setAviso("Guardado.");
    } catch (e: any) {
      setAviso(e?.response?.data?.message ?? "No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  };

  const sinCambiosCarta =
    cFecha.trim() === (fechaDMA(carta?.fecha_nacimiento) ?? "")
    && cHora.trim() === (carta?.hora_nacimiento ? carta.hora_nacimiento.slice(0, 5) : "")
    && cLugar.trim() === (carta?.lugar ?? "")
    && cRegion.trim() === (carta?.region ?? "")
    && cPais.trim() === (carta?.pais ?? "");

  const guardarRio = async () => {
    if (!persona || guardandoRio || edadRio.trim() === "") return;
    const e = Number(edadRio);
    if (!Number.isInteger(e) || e < 0 || e > 120) { setAviso("La edad tiene que ser un número entre 0 y 120."); return; }
    setGuardandoRio(true);
    setAviso(null);
    try {
      await axios.put(`${API_URL}/linea-vida/${persona.id}/edad`, { edad: e }, { headers: adminHeaders() });
      setEdadRioGuardada(e);
      setAviso(t("lineaVida.admin.hecho"));
    } catch {
      setAviso("No se pudo guardar la línea de vida (¿falta correr backend/sql/linea-vida.sql?).");
    } finally {
      setGuardandoRio(false);
    }
  };

  const guardarCarta = async () => {
    if (!persona || guardandoCarta || sinCambiosCarta) return;
    const iso = dmaAIso(cFecha);
    if (!cFecha.trim() || iso === null) {
      setAviso("La fecha de la carta tiene que ser día/mes/año, por ejemplo 17/05/1990.");
      return;
    }
    const hm = /^(\d{1,2}):(\d{2})$/.exec(cHora.trim());
    if (!hm || Number(hm[1]) > 23 || Number(hm[2]) > 59) {
      setAviso("La hora de la carta tiene que ser HH:MM, por ejemplo 08:30.");
      return;
    }
    if (!cLugar.trim() || !cPais.trim()) {
      setAviso("Hacen falta al menos el lugar y el país de nacimiento.");
      return;
    }
    setGuardandoCarta(true);
    setAviso(null);
    try {
      const { data } = await axios.patch(
        `${API_URL}/metodo-astrologia/admin/${persona.id}/nacimiento`,
        {
          fecha_nacimiento: iso,
          hora_nacimiento: hm[1].padStart(2, "0") + ":" + hm[2],
          lugar: cLugar.trim(),
          region: cRegion.trim(),
          pais: cPais.trim(),
        },
        { headers: adminHeaders(), timeout: 30000 },
      );
      if (data?.success === false) {
        setAviso(data?.message ?? "No se pudieron guardar los datos de la carta.");
        return;
      }
      await cargar();
      setAviso(data?.recalculada === false
        ? (data?.message ?? "Datos guardados, pero no he encontrado ese lugar: revísalo.")
        : "Datos de la carta guardados.");
    } catch (e: any) {
      setAviso(e?.response?.data?.message ?? "No se pudieron guardar los datos de la carta.");
    } finally {
      setGuardandoCarta(false);
    }
  };

  // El correo de acceso lo escribe María (con el usuario y la contraseña) y se manda desde aquí.
  const [correoAbierto, setCorreoAbierto] = useState(false);

  const emailCoincide = !!persona && emailConfirma.trim().toLowerCase() === persona.email.trim().toLowerCase();

  // Borra la cuenta entera y todo lo suyo (no tiene vuelta atrás).
  const eliminar = async () => {
    if (!persona || !emailCoincide) return;
    setOcupado(true);
    setAviso(null);
    try {
      await axios.delete(`${API_URL}/user/admin/usuario/${persona.id}`, { headers: adminHeaders() });
      navigate("/admin/asesorias", { state: { aviso: `Cuenta de ${persona.name} eliminada con todos sus datos.` } });
    } catch (e: any) {
      setAviso(e?.response?.data?.message ?? "No se pudo eliminar la cuenta.");
      setOcupado(false);
    }
  };

  if (verificando || cargando) {
    return <LifeLoading variant="private" />;
  }

  if (!persona) {
    return (
      <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
        <SiteHeader variant="private" />
        <Flex flex="1" direction="column" align="center" justify="center" gap={5} px={5}>
          <Text color="#3B2418" fontSize="xl" fontStyle="italic">{aviso ?? "Esa cuenta no existe (¿ya la has eliminado?)."}</Text>
          <BotonPildora onClick={() => navigate("/admin/asesorias")}>Volver a Asesorías</BotonPildora>
        </Flex>
        <SiteFooter />
      </Box>
    );
  }

  const pendiente = persona.email_confirmado === false;
  const activada = persona.email_confirmado === true;

  /** Etiqueta pequeña de un campo (sobre el mármol). */
  const etiqueta = (texto: string, para?: string) => {
    const estilo = { display: "block", fontSize: "xs", letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: "700", color: TINTA, opacity: 0.8, mb: 2, ml: 2 } as const;
    return para
      ? <Text as="label" htmlFor={para} {...estilo}>{texto}</Text>
      : <Text {...estilo}>{texto}</Text>;
  };

  const campo = (id: string, texto: string, valor: string, cambiar: (v: string) => void, ayuda?: string, extra?: object) => (
    <Box>
      {etiqueta(texto, id)}
      <Input id={id} value={valor} onChange={(e) => { cambiar(e.target.value); setAviso(null); }}
             placeholder={ayuda} autoComplete="off" {...ESTILO_CAMPO} {...extra} />
    </Box>
  );

  /** Un dato que solo se mira, sobre el mármol. */
  const dato = (texto: string, valor?: string | null) => (
    <Box>
      {etiqueta(texto)}
      <Flex align="center" minH="50px" px={5} borderRadius="full" bg="transparent" border="1.5px solid #3B241855">
        <Text fontSize="lg" fontWeight="600" noOfLines={1} wordBreak="break-all">{valor || "—"}</Text>
      </Flex>
    </Box>
  );

  const tituloMarmol = (texto: string) => (
    <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" letterSpacing="0.12em" textTransform="uppercase" color={TINTA}>
      {texto}
    </Text>
  );

  /** Un dato de la carta astral que se escribe, sobre el cielo. */
  const campoCielo = (id: string, texto: string, valor: string, cambiar: (v: string) => void, ayuda?: string, extra?: object) => (
    <Box>
      <Text as="label" htmlFor={id} display="block" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase"
            fontWeight="700" color={astrologiaTxt} mb={2} ml={2}
            style={{ textShadow: sombraTexto(astrologiaNom, astrologiaBg) }}>
        {texto}
      </Text>
      <Input id={id} value={valor} onChange={(e) => { cambiar(e.target.value); setAviso(null); }}
             placeholder={ayuda} autoComplete="off" {...ESTILO_CAMPO_VIDRIO} fontSize="lg" {...extra} />
    </Box>
  );

  return (
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif">
      <SiteHeader variant="private" />

      <Flex flex="1" justify="center" px={{ base: 4, md: 10 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}>
        <Box w="100%" maxW="860px">
          {/* ── Cabecera: mandala, nombre y email ── */}
          <Reveal direction="down" distance={16}>
            <Flex direction="column" align="center" textAlign="center" mb={{ base: 7, md: 9 }}>
              <Box mb={4}><MandalaTurquesa tam="56px" /></Box>
              <Text color="#3B2418" fontSize={{ base: "2xl", md: "4xl" }} fontWeight="700" letterSpacing="0.08em"
                    textTransform="uppercase" lineHeight="1.15">
                {persona.name}
              </Text>
              <Text color="#3B2418" opacity={0.8} fontSize="lg" fontStyle="italic" mt={1}>{persona.email}</Text>
            </Flex>
          </Reveal>

          {aviso && (
            <Text role="status" color="#3B2418" fontSize="md" fontStyle="italic" textAlign="center" mb={5}>{aviso}</Text>
          )}

          {/* ── Datos personales ── */}
          <Reveal direction="up" distance={22} delay={0.15} mb={{ base: 5, md: 7 }}>
            <Box {...CAJA_MARMOL}>
              <Flex align="center" justify="space-between" gap={3} wrap="wrap" mb={6}>
                {tituloMarmol("Datos personales")}
                <Flex align="center" gap={2} px={4} py="5px" borderRadius="full" bg="transparent" border="1.5px solid #3B241888">
                  <Box w="9px" h="9px" borderRadius="full" bg={pendiente ? "#d99a2b" : activada ? "#1f9d8f" : "#9aa"}
                       />
                  <Text fontSize="md" fontWeight="700">
                    {pendiente ? "Pendiente de activar" : activada ? "Activada" : "—"}
                  </Text>
                </Flex>
              </Flex>

              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 4, md: 5 }}>
                {campo("datos-nombre", "Nombre", nombre, setNombre, undefined, { maxLength: 20 })}
                {campo("datos-telefono", "Teléfono (opcional)", telefono, setTelefono, "+34 600 11 22 33", { type: "tel" })}
                {campo("datos-nacimiento", "Fecha de nacimiento", nacimiento, (v) => setNacimiento(mascaraDMA(v)), "dd/mm/aaaa", { inputMode: "numeric" })}
                {dato("Alta", fechaDMA(persona.created_at))}
              </Grid>

              <Flex justify="flex-end" mt={7}>
                <PildoraMarmol off={guardando || sinCambios} onClick={guardar}>
                  {guardando ? "Guardando…" : "Guardar"}
                </PildoraMarmol>
              </Flex>
            </Box>
          </Reveal>

          {/* ── Carta astral: el cielo de Astrología ── */}
          <Reveal direction="up" distance={22} delay={0.3} mb={{ base: 5, md: 7 }}>
            <Box {...CAJA_CIELO}>
              <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" letterSpacing="0.12em" textTransform="uppercase" color={astrologiaTxt}
                    mb={7} style={{ textShadow: sombraTexto(astrologiaNom, astrologiaBg) }}>
                Carta astral
              </Text>
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 4, md: 5 }}>
                {campoCielo("carta-fecha", "Fecha", cFecha, (v) => setCFecha(mascaraDMA(v)), "dd/mm/aaaa", { inputMode: "numeric" })}
                {campoCielo("carta-hora", "Hora", cHora, setCHora, "HH:MM", { inputMode: "numeric" })}
                {campoCielo("carta-lugar", "Lugar", cLugar, setCLugar)}
                {campoCielo("carta-region", "Región", cRegion, setCRegion)}
                {campoCielo("carta-pais", "País", cPais, setCPais)}
              </Grid>
              <Flex justify="flex-end" gap={3} wrap="wrap" mt={8}>
                <BotonPildora ocupado={guardandoCarta || sinCambiosCarta} onClick={guardarCarta}>
                  {guardandoCarta ? "Guardando…" : "Guardar datos de la carta"}
                </BotonPildora>
                <BotonPildora solido desactivado={!carta?.fecha_nacimiento} onClick={() => navigate(`/admin/astrologia/${persona.id}`)}>Abrir su carta astral</BotonPildora>
              </Flex>
            </Box>
          </Reveal>

          {/* ── Línea de vida: la edad de la persona (el río tiene un año por cada edad) ── */}
          <Reveal direction="up" distance={22} delay={0.35} mb={{ base: 5, md: 7 }}>
            <Box {...CAJA_MARMOL}>
              <Box mb={3}>{tituloMarmol(t("lineaVida.admin.titulo"))}</Box>
              <Text fontSize="lg" fontStyle="italic" mb={6}>{t("lineaVida.admin.ayuda")}</Text>
              <Flex align="flex-end" gap={4} wrap="wrap">
                <Box w="180px">{campo("rio-edad", t("lineaVida.admin.edad"), edadRio, (v) => setEdadRio(v.replace(/\D/g, "").slice(0, 3)), undefined, { inputMode: "numeric" })}</Box>
                <PildoraMarmol off={guardandoRio || edadRio.trim() === "" || edadRio === String(edadRioGuardada ?? "")} onClick={guardarRio}>
                  {guardandoRio ? "Guardando…" : edadRioGuardada === null ? t("lineaVida.admin.crear") : t("lineaVida.admin.actualizar")}
                </PildoraMarmol>
              </Flex>
            </Box>
          </Reveal>

          {/* ── Acceso: el correo con su usuario y su contraseña, que escribe María ── */}
          <Reveal direction="up" distance={22} delay={0.4} mb={{ base: 5, md: 7 }}>
            <Box {...CAJA_MARMOL}>
              <Box mb={5}>{tituloMarmol(pendiente ? "Activación" : "Acceso")}</Box>
              <Text color="#3B2418" opacity={0.85} fontSize="md" fontStyle="italic" mb={4}>
                {pendiente
                  ? "Aún no ha entrado. La cuenta se activa cuando entre la primera vez con la contraseña que tú le pongas."
                  : "Ya la ha activado. Puedes mandarle un correo con una contraseña nueva."}
              </Text>
              <Flex gap={3} wrap="wrap">
                <PildoraMarmol off={ocupado} onClick={() => setCorreoAbierto(true)}>Escribir y enviar el correo de acceso</PildoraMarmol>
              </Flex>
            </Box>
          </Reveal>

          {/* ── Eliminar la cuenta: al final, apartado y con confirmación ── */}
          <Reveal direction="up" distance={22} delay={0.6} mt={{ base: 9, md: 12 }}>
            <Box {...CAJA_VIDRIO}>
              <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="700" letterSpacing="0.12em" textTransform="uppercase" mb={4}>
                Eliminar cuenta
              </Text>
              {!eliminando ? (
                <Flex align="center" justify="space-between" gap={4} wrap="wrap">
                  <Text fontSize="md" opacity={0.85} fontStyle="italic">
                    Se borran su cuenta y todos sus datos. No se puede deshacer.
                  </Text>
                  <BotonPildora peligro onClick={() => { setEliminando(true); setEmailConfirma(""); }}>Eliminar cuenta</BotonPildora>
                </Flex>
              ) : (
                <Box>
                  <Text as="label" htmlFor="eliminar-email" display="block" fontSize="md" opacity={0.9} mb={3}>
                    Para confirmar, escribe su email: <strong>{persona.email}</strong>
                  </Text>
                  <Input id="eliminar-email" type="email" value={emailConfirma} onChange={(e) => setEmailConfirma(e.target.value)}
                         autoComplete="off" autoFocus {...ESTILO_CAMPO_VIDRIO} />
                  <Flex gap={3} mt={4} wrap="wrap">
                    <BotonPildora onClick={() => { setEliminando(false); setEmailConfirma(""); }}>Cancelar</BotonPildora>
                    <BotonPildora peligro ocupado={ocupado || !emailCoincide} onClick={eliminar}>
                      {ocupado ? "Eliminando…" : "Eliminar para siempre"}
                    </BotonPildora>
                  </Flex>
                </Box>
              )}
            </Box>
          </Reveal>

          <Flex mt={{ base: 8, md: 10 }}>
            <BotonPildora onClick={() => navigate("/admin/asesorias")}>Volver</BotonPildora>
          </Flex>
        </Box>
      </Flex>

      {persona && (
        <CorreoEditable
          abierto={correoAbierto}
          titulo={`Correo para ${persona.name}`}
          para={persona.email}
          asuntoInicial="Tu cuenta ya está lista"
          textoInicial={`Hola ${persona.name},

Ya tienes tu cuenta. Estos son tus datos para entrar:

**Usuario:** ${persona.email}
**Contraseña:** {{contraseña}}

Entra con el botón de abajo.

Un abrazo,
María`}
          contrasenaInicial=""
          etiquetaBoton="Entrar a mi cuenta"
          onEnviar={async (d) => {
            if (!d.contrasena) return { ok: false, mensaje: "Escribe la contraseña que le vas a dar." };
            const r = await axios.post<{ correoEnviado: boolean }>(`${API_URL}/user/admin/usuario/${persona.id}/correo`, d, { headers: adminHeaders() });
            return r.data.correoEnviado
              ? { ok: true, mensaje: `Correo enviado a ${persona.email}.` }
              : { ok: false, mensaje: "El correo NO ha salido. Vuelve a intentarlo en un momento." };
          }}
          onCerrar={() => setCorreoAbierto(false)}
        />
      )}

      <SiteFooter />
    </Box>
  );
}

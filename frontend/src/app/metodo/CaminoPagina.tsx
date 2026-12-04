// El CAMINO de una disciplina (/camino/<slug>): todas sus páginas como cajitas
// unidas por flechas, para ver de un vistazo por dónde se va y qué queda. Es lo
// primero que ve la persona al pulsar una disciplina. Las páginas abiertas se
// pulsan; las que aún abre María salen con candado. María (panel de admin
// desbloqueado) entra a donde quiera.
//
// De arriba abajo: el header de la casa (icono + nombre con la foto de la
// disciplina), la barra de avance (el número CUENTA hasta su valor y la barra se
// llena con un brillo que la recorre) y el camino.
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Navigate, useParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Box, Flex, Text } from "@chakra-ui/react";
import SiteHeader from "../../components/global/SiteHeader";
import SiteFooter from "../../components/global/Footer";
import { CaminoCargando } from "../../components/metodo/CaminoCargando";
import { Contador, Reveal } from "../../components/global/Reveal";
import { MetodoStepHeader } from "../../components/metodo/MetodoStepHeader";
import { esSoloLectura, rutaHome } from "../../api/sesion";
import { useT } from "../../i18n";
import { esMariaMirando, personaActiva } from "../../api/persona";
import { claveDeSlug, porcentajeCamino } from "../../data/camino";
import { disciplinaByKey } from "../../data/adminDisciplinas";
import { API_URL, FONDO_PAGINA_BEIGE, FONDO_PAGINA_TURQUESA } from "../../GlobalVariables";
import CaminoDisciplina from "../../components/metodo/CaminoDisciplina";
import LineaDeVidaCamino from "../../components/metodo/LineaDeVidaCamino";

/** La barra de avance: se llena con un muelle suave y sin brillo. */
function BarraAvance({ pct, color }: { pct: number; color: string }) {
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAncho(Math.max(0, Math.min(100, pct))));
    return () => cancelAnimationFrame(id);
  }, [pct]);

  return (
    <Box
      w="100%"
      h="8px"
      borderRadius="full"
      bg={`${FONDO_PAGINA_TURQUESA}33`}
      overflow="hidden"
      position="relative"
    >
      <Box
        h="100%"
        w={`${ancho}%`}
        borderRadius="full"
        position="relative"
        overflow="hidden"
        bg={color}
        transition="width 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.15s"
      >
      </Box>
    </Box>
  );
}

export default function CaminoPagina() {
  const { disciplina } = useParams();
  const clave = claveDeSlug(disciplina);
  const t = useT();
  const [cargando, setCargando] = useState(true);
  // Por dónde va la persona (el mismo progreso que mide «Tu camino» de /home).
  const [progreso, setProgreso] = useState<Record<string, number> | null>(null);
  // La persona de lectura no tiene progreso que medir: ni barra ni llamada al servidor.
  const sinProgreso = esSoloLectura();
  useEffect(() => {
    if (sinProgreso) { setProgreso({}); return; }
    let cancel = false;
    axios.get<Record<string, number>>(`${API_URL}/recorrido-progreso`)
      .then((r) => { if (!cancel) setProgreso(r.data ?? {}); })
      .catch(() => { if (!cancel) setProgreso({}); });
    return () => { cancel = true; };
  }, [disciplina, sinProgreso]);

  const listo = !cargando && progreso !== null;
  // EL ORDEN DE ENTRADA, uno detrás de otro: 0 = el header; 1 = la barra (cuando el header ha
  // acabado de entrar y de escribir su título); 2 = el camino (cuando la barra se ha llenado).
  const reducir = useReducedMotion();
  const [fase, setFase] = useState(0);
  useEffect(() => {
    if (!listo) return;
    if (reducir) { setFase(2); return; }
    if (fase >= 2) return;
    const id = window.setTimeout(() => setFase((f) => f + 1), fase === 0 ? 1200 : 200);
    return () => window.clearTimeout(id);
  }, [listo, fase, reducir]);

  if (!clave) return <Navigate to={rutaHome()} replace />;
  const disc = disciplinaByKey(disciplina === "medicinachina" ? "tcm" : disciplina ?? "");
  const pct = progreso ? porcentajeCamino(progreso, clave) : 0;
  // Hasta tener el camino Y el progreso no se pinta nada de la página: solo el header de la casa
  // y, en el centro, el loader de ESTA disciplina (nada de mandala genérico ni de cabecera que
  // entra por su cuenta).

  return (
    // En ordenador, el camino se ve como con un 110 % de zoom (todo un pelín más grande); en móvil, a su tamaño.
    <Box minH="100vh" display="flex" flexDirection="column" bg="#F0DCC0" fontFamily="'EB Garamond', serif"
         sx={{ "@media (min-width: 768px)": { zoom: 1.1 } }}>
      {/* Mientras carga, la MISMA pantalla que la descarga de la página (header + loader). */}
      {!listo && <Box position="fixed" inset={0} zIndex={5}><CaminoCargando txt={disc?.txt} /></Box>}
      <SiteHeader variant="private" />

      <Flex flex="1" direction="column" align="center" px={{ base: 4, md: 8 }} pt={{ base: 8, md: 12 }} pb={{ base: 10, md: 14 }}
            display={listo ? "flex" : "none"}>
        {disc && listo && (
          <Reveal direction="down" distance={18} duration={0.7} w="100%" maxW="850px">
            <MetodoStepHeader
              // Astrología y Psicología van sin icono en el header del camino.
              icon={disciplina === "astrologia" || disciplina === "psicologia" ? null : <disc.Icon size={{ base: "40px", md: "52px" }} />}
              // La persona de lectura ve en el título a qué ha venido: «Astrología: Tu Carta Astral».
              title={disciplina === "psicologia" ? t("home.cajas.vida").toUpperCase() : disciplina === "astrologia" && esSoloLectura() ? `${disc.nombre} - ${t("metodo.astro.paso.introduccion")}` : disc.nombre}
              nom={disc.nombre}
              bgColor={disciplina === "astrologia" ? FONDO_PAGINA_BEIGE : `${disc.bg}dd`}
              color={disciplina === "astrologia" ? FONDO_PAGINA_TURQUESA : disc.txt}
              fondoFoto={disciplina === "astrologia" ? "/img/fondos/astrologia-marmol.webp" : undefined}
              mb={0}
            />
          </Reveal>
        )}

        {/* La persona de lectura: una frase bajo el header, con aire por encima y por debajo. Fuera de las cajas: turquesa oscuro. */}
        {listo && sinProgreso && disciplina === "astrologia" && fase >= 1 && (
          <Reveal direction="up" distance={14} duration={0.6} w="100%" maxW="680px" mt={{ base: 8, md: 10 }} mb={{ base: 10, md: 14 }}>
            <Text color={FONDO_PAGINA_TURQUESA} fontSize={{ base: "lg", md: "xl" }} lineHeight="1.8" textAlign="center" fontStyle="italic">
              {t("metodo.camino.astro.lectura", { nombre: (localStorage.getItem("name") ?? "").trim().split(/\s+/)[0] ?? "" })}
            </Text>
          </Reveal>
        )}

        {/* La barra de avance. Fuera de las cajas: turquesa oscuro y sin sombra de texto. */}
        {listo && !sinProgreso && fase >= 1 && <Reveal direction="up" distance={14} duration={0.45} w="100%" display="flex" justifyContent="center"
                mt={{ base: 7, md: 9 }} mb={{ base: 9, md: 12 }}>
          <Flex align="center" gap={4} w={{ base: "86%", md: "460px" }} maxW="100%">
            <Box flex="1" minW={0}><BarraAvance pct={pct} color={FONDO_PAGINA_TURQUESA} /></Box>
            <Text color={FONDO_PAGINA_TURQUESA} fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" minW="64px" textAlign="right" lineHeight="1">
              <Contador valor={pct} sufijo="%" duracion={0.9} />
            </Text>
          </Flex>
        </Reveal>}

        {/* Psicología: la línea de vida (escribes edad o año y se coloca sola) antes de las cajitas. */}
        {listo && disciplina === "psicologia" && !sinProgreso && fase >= 1 && (
          <Reveal direction="up" distance={14} duration={0.6} w="100%" display="flex" justifyContent="center" mt={{ base: 7, md: 9 }} mb={{ base: 9, md: 12 }}>
            <LineaDeVidaCamino />
          </Reveal>
        )}

        {/* María, dentro del camino de la persona, ve además los botones para abrirle pasos. */}
        <CaminoDisciplina mostrar={fase >= 2} clave={clave} userId={personaActiva()?.id} esAdmin={esMariaMirando()} onCargando={setCargando} />
      </Flex>

      <SiteFooter />
    </Box>
  );
}
